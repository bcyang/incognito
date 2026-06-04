import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import 'dotenv/config';

// Prisma 7 BetterSqlite3 adapter takes an object with a url
const url = process.env.DATABASE_URL || 'file:./dev.db';
const adapter = new PrismaBetterSqlite3({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  const brokers = [
    // People Search Sites (Most visible)
    {
      name: 'TruePeopleSearch',
      domain: 'truepeoplesearch.com',
      strategy: 'WEB_FORM',
      optOutUrl: 'https://www.truepeoplesearch.com/removal',
      difficulty: 2
    },
    {
      name: 'Whitepages',
      domain: 'whitepages.com',
      strategy: 'WEB_FORM',
      optOutUrl: 'https://www.whitepages.com/suppression-requests',
      difficulty: 3
    },
    {
      name: 'Spokeo',
      domain: 'spokeo.com',
      strategy: 'WEB_FORM',
      optOutUrl: 'https://www.spokeo.com/optout',
      difficulty: 2
    },
    {
      name: 'FastPeopleSearch',
      domain: 'fastpeoplesearch.com',
      strategy: 'WEB_FORM',
      optOutUrl: 'https://www.fastpeoplesearch.com/removal',
      difficulty: 2
    },
    {
      name: 'MyLife',
      domain: 'mylife.com',
      strategy: 'WEB_FORM',
      optOutUrl: 'https://www.mylife.com/ccpa',
      difficulty: 4
    },
    {
      name: 'Radaris',
      domain: 'radaris.com',
      strategy: 'WEB_FORM',
      optOutUrl: 'https://radaris.com/control/privacy',
      difficulty: 3
    },

    // Large Data Aggregators (Background players)
    {
      name: 'Acxiom',
      domain: 'acxiom.com',
      strategy: 'EMAIL_REQUEST',
      privacyEmail: 'privacy@acxiom.com',
      difficulty: 2
    },
    {
      name: 'LexisNexis',
      domain: 'lexisnexis.com',
      strategy: 'EMAIL_REQUEST',
      privacyEmail: 'privacy.policy@lexisnexis.com',
      difficulty: 4
    },
    {
      name: 'Epsilon',
      domain: 'epsilon.com',
      strategy: 'EMAIL_REQUEST',
      privacyEmail: 'privacy@epsilon.com',
      difficulty: 3
    },
    {
      name: 'Oracle (BlueKai)',
      domain: 'oracle.com',
      strategy: 'EMAIL_REQUEST',
      privacyEmail: 'privacy_ww@oracle.com',
      difficulty: 3
    },
    {
      name: 'Data Axle',
      domain: 'data-axle.com',
      strategy: 'WEB_FORM',
      optOutUrl: 'https://www.data-axle.com/do-not-sell-my-data/',
      difficulty: 2
    }
  ];

  for (const broker of brokers) {
    await prisma.broker.upsert({
      where: { domain: broker.domain },
      update: broker,
      create: broker,
    });
  }

  console.log(`Seed data inserted: ${brokers.length} brokers registered.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
