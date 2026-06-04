import { BaseAutomator } from './base.js';

export class TruePeopleSearchAutomator extends BaseAutomator {
  async verify(pii: { name?: string; email?: string }): Promise<{ success: boolean; results: any[]; details: string }> {
    if (!this.page) throw new Error('Automator not initialized');

    try {
      let url = 'https://www.truepeoplesearch.com';
      if (pii.email) {
        url = `https://www.truepeoplesearch.com/results?email=${encodeURIComponent(pii.email)}`;
      } else if (pii.name) {
        url = `https://www.truepeoplesearch.com/results?name=${encodeURIComponent(pii.name)}`;
      }

      console.log(`  -> Navigating directly to ${url}...`);
      await this.sleep(Math.floor(Math.random() * 3000) + 2000); // 2-5s sleep
      await this.page.goto(url, { waitUntil: 'domcontentloaded' });
      
      console.log('  -> Waiting for search results...');
      // Wait for either results OR a "not found" message
      await Promise.race([
        this.page.waitForSelector('.card-body', { timeout: 10000 }),
        this.page.waitForSelector('.alert-warning', { timeout: 10000 }),
        this.page.waitForSelector('text=No Results Found', { timeout: 10000 })
      ]).catch(() => null);

      const results = await this.page.$$eval('.card-body', (cards) => {
        return cards.map(card => {
          const name = card.querySelector('.h1')?.textContent?.replace(/\n/g, '').trim() || 'Unknown';
          const age = card.querySelector('.h2')?.textContent?.replace(/\n/g, '').trim() || 'Unknown';
          const location = card.querySelector('.col-12')?.textContent?.replace(/\n/g, '').trim() || 'Unknown';
          const recordLink = (card.closest('a') as any)?.href || '';
          return { name, age, location, recordLink };
        });
      });

      if (results.length === 0) {
        const title = await this.page.title();
        const bodySnippet = await this.page.evaluate(() => document.body.innerText.substring(0, 500));
        console.log(`  [DEBUG] Page Title: ${title}`);
        console.log(`  [DEBUG] Body Snippet: ${bodySnippet.replace(/\n/g, ' ')}`);
        await this.screenshot('truepeoplesearch_none');
      }

      return { 
        success: results.length > 0, 
        results, 
        details: results.length > 0 ? `Found ${results.length} records.` : 'No results found on the results page.'
      };

    } catch (error: any) {
      await this.screenshot('truepeoplesearch_error');
      return { success: false, results: [], details: `Verification failed: ${error.message}` };
    }
  }

  async execute(pii: { name?: string; email?: string; recordId?: string }): Promise<{ success: boolean; details: string }> {
    if (!this.page) throw new Error('Automator not initialized');

    try {
      console.log('  -> Navigating to TruePeopleSearch removal page...');
      await this.page.goto('https://www.truepeoplesearch.com/removal', { waitUntil: 'networkidle' });

      // Step 1: Agree to terms (Check the checkbox and click Begin)
      // Note: Actual selectors may vary, using common patterns for demonstration
      const checkbox = await this.page.$('input[type="checkbox"]');
      if (checkbox) await checkbox.check();
      
      const beginButton = await this.page.$('button:has-text("Begin Removal")');
      if (beginButton) await beginButton.click();

      // Step 2: Search for the record
      console.log('  -> Searching for record...');
      if (pii.email) {
        await this.page.fill('input[name="Email"]', pii.email);
      } else if (pii.name) {
        await this.page.fill('input[name="Name"]', pii.name);
      }
      
      await this.page.click('button[id="btnSubmit"]');
      await this.page.waitForLoadState('networkidle');

      // Step 3: Identify and Remove
      // This is the point where a user might need to pick from multiple results.
      // For the "Depth-First" flow, we'll log that we've reached this page.
      const currentUrl = this.page.url();
      
      return { 
        success: true, 
        details: `Reached search results at ${currentUrl}. User may need to manually select the correct record to complete removal.` 
      };

    } catch (error: any) {
      return { success: false, details: `Automation failed: ${error.message}` };
    }
  }
}
