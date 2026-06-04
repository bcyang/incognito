import { Command } from 'commander';
import { PrismaClient, TimelineAction, Broker, ScanResult } from '../generated/prisma/client.js';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import { TruePeopleSearchAutomator } from './automators/truepeoplesearch.js';
import { WhitepagesAutomator } from './automators/whitepages.js';
import { SearchDiscoveryAutomator } from './automators/search_discovery.js';
import { Mailer } from './utils/mailer.js';
import 'dotenv/config';

const url = process.env.DATABASE_URL || 'file:./dev.db';
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

const program = new Command();

program
  .name('incognito')
  .description('Personal Data Removal CLI')
  .version('1.0.0');

program
  .command('scan')
  .description('Scan for personal information on the web')
  .option('--name <name>', 'Full name to search for')
  .option('--phone <phone>', 'Phone number to search for')
  .option('--email <email>', 'Email address to search for')
  .option('--fast', 'Skip deep verification of results')
  .option('--headful', 'Run browser in visible mode')
  .action(async (options: { name?: string; phone?: string; email?: string; fast: boolean; headful: boolean }) => {
    console.log('🔍 Scanning for:', options);
    
    const brokers: Broker[] = await prisma.broker.findMany();
    const discovery = new SearchDiscoveryAutomator({ headless: !options.headful });
    await discovery.init();
    
    for (const broker of brokers) {
      console.log(`\nChecking ${broker.name}...`);
      
      let foundData = JSON.stringify(options);
      let details = `Found potential data on ${broker.name}`;
      let verified = false;

      // Deep verification for People Search sites (what a stranger sees)
      if (!options.fast && (broker.name === 'TruePeopleSearch' || broker.name === 'Whitepages' || broker.strategy === 'WEB_FORM')) {
        const res = await discovery.verify(options, broker.domain);
        
        if (res.success) {
          console.log(`✅ [VERIFIED] Indexed records found for ${broker.name} via Google:`);
          console.table(res.results.map(r => ({ Title: r.title, Link: r.link })));
          foundData = JSON.stringify({ ...options, verifiedResults: res.results });
          details = `Verified ${res.results.length} indexed records found.`;
          verified = true;
        } else {
          // Fallback to direct scraping
          let automator: any;
          if (broker.name === 'TruePeopleSearch') {
            automator = new TruePeopleSearchAutomator({ headless: !options.headful });
          } else if (broker.name === 'Whitepages') {
            automator = new WhitepagesAutomator({ headless: !options.headful });
          } else {
            // Default to SearchDiscovery (which is already done above)
            continue;
          }

          await automator.init();
          const directRes = await automator.verify(options);
          await automator.cleanup();

          if (directRes.success) {
            console.log(`✅ [VERIFIED] Results for ${broker.name} (Direct):`);
            console.table(directRes.results);
            foundData = JSON.stringify({ ...options, verifiedResults: directRes.results });
            details = `Verified ${directRes.results.length} direct records found.`;
            verified = true;
          } else {
            console.log(`❌ [FAILED] ${broker.name} verification failed: ${directRes.details}`);
          }
        }
      }

      // For data aggregators like Acxiom, we skip verification and mark as discovered
      if (broker.strategy === 'EMAIL_REQUEST') {
        details = `${broker.name} is a background aggregator. No public search available.`;
      } else if (!verified && !options.fast && (broker.name === 'TruePeopleSearch' || broker.name === 'Whitepages')) {
        console.log(`ℹ️ No specific matches found on ${broker.name} search page.`);
        continue;
      }

      await prisma.scanResult.create({
        data: {
          brokerId: broker.id,
          foundData,
          sourceUrl: broker.optOutUrl || `https://${broker.domain}/search`,
          status: 'DISCOVERED'
        }
      });

      await prisma.timelineAction.create({
        data: {
          brokerId: broker.id,
          actionType: 'SCAN',
          status: 'SUCCESS',
          details
        }
      });
    }

    await discovery.cleanup();
    console.log('\n✅ Scan complete. Run `incognito status` to see the timeline.');
  });


program
  .command('remove')
  .description('Execute removal actions for discovered data')
  .argument('[broker]', 'Specific broker to target')
  .option('--no-dry-run', 'Send actual emails (Dry run by default)')
  .option('--headful', 'Run browser in visible mode for web forms')
  .action(async (brokerName: string | undefined, options: { dryRun: boolean; headful: boolean }) => {
    const results = await prisma.scanResult.findMany({
      where: brokerName ? { broker: { name: brokerName } } : { status: 'DISCOVERED' },
      include: { broker: true }
    });

    if (results.length === 0) {
      console.log('No pending removals found.');
      return;
    }

    const mailer = new Mailer();

    for (const result of results) {
      console.log(`\n🚀 Executing removal for ${result.broker.name}...`);
      const pii = JSON.parse(result.foundData);
      
      let success = false;
      let details = '';
      let actionType = '';

      if (result.broker.name === 'TruePeopleSearch') {
        actionType = 'FORM_SUBMITTED';
        const automator = new TruePeopleSearchAutomator({ headless: !options.headful });
        await automator.init();
        const res = await automator.execute(pii);
        await automator.cleanup();
        success = res.success;
        details = res.details;
      } else if (result.broker.strategy === 'EMAIL_REQUEST') {
        actionType = 'EMAIL_SENT';
        const template = mailer.generateCCPATemplate(pii);
        const res = await mailer.send({
          to: result.broker.privacyEmail || '',
          subject: template.subject,
          body: template.body,
          dryRun: options.dryRun
        });
        success = res.success;
        details = res.details;
      } else {
        actionType = 'MANUAL_REQUIRED';
        success = true;
        details = `No automation available for ${result.broker.name}. Please visit ${result.broker.optOutUrl} manually.`;
      }

      await prisma.timelineAction.create({
        data: {
          brokerId: result.brokerId,
          actionType,
          status: success ? 'SUCCESS' : 'FAILURE',
          details,
          expectedRemovalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      });

      if (success) {
        await prisma.scanResult.update({
          where: { id: result.id },
          data: { status: 'PENDING_REMOVAL' }
        });
        console.log(`✅ Action completed for ${result.broker.name}.`);
      } else {
        console.error(`❌ Action failed for ${result.broker.name}: ${details}`);
      }
    }
  });


program
  .command('status')
  .description('Show the status of data removal requests')
  .action(async () => {
    const timeline = await prisma.timelineAction.findMany({
      include: { broker: true },
      orderBy: { timestamp: 'desc' }
    });
    
    if (timeline.length === 0) {
      console.log('No actions found in timeline.');
      return;
    }

    console.table(timeline.map((t: TimelineAction & { broker: Broker }) => ({
      Timestamp: t.timestamp.toLocaleString(),
      Broker: t.broker.name,
      Action: t.actionType,
      Status: t.status,
      ExpectedRemoval: t.expectedRemovalDate ? t.expectedRemovalDate.toLocaleDateString() : 'N/A'
    })));
  });


program.parse();
