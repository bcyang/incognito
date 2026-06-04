import { BaseAutomator } from './base.js';

export class WhitepagesAutomator extends BaseAutomator {
  async verify(pii: { name?: string }): Promise<{ success: boolean; results: any[]; details: string }> {
    if (!this.page) throw new Error('Automator not initialized');

    try {
      let url = 'https://www.whitepages.com';
      if (pii.name) {
        const formattedName = pii.name.replace(/\s+/g, '-');
        url = `https://www.whitepages.com/name/${encodeURIComponent(formattedName)}`;
      }

      console.log(`  -> Navigating directly to ${url}...`);
      await this.page.goto(url, { waitUntil: 'domcontentloaded' });
      
      console.log('  -> Waiting for search results...');
      await this.page.waitForSelector('.serp-card', { timeout: 10000 }).catch(() => null);

      const results = await this.page.$$eval('.serp-card', (cards) => {
        return cards.map(card => {
          const name = card.querySelector('.name')?.textContent?.trim() || 'Unknown';
          const age = card.querySelector('.age')?.textContent?.trim() || 'Unknown';
          const location = card.querySelector('.location')?.textContent?.trim() || 'Unknown';
          return { name, age, location };
        });
      });

      if (results.length === 0) {
        await this.screenshot('whitepages_none');
      }

      return { 
        success: results.length > 0, 
        results, 
        details: results.length > 0 ? `Found ${results.length} records.` : 'No results found or blocked by bot protection.'
      };

    } catch (error: any) {
      await this.screenshot('whitepages_error');
      return { success: false, results: [], details: `Verification failed: ${error.message}` };
    }
  }

  async execute(pii: any): Promise<{ success: boolean; details: string }> {
    return { success: false, details: 'Automated removal for Whitepages is complex and requires manual steps. Please follow the instructions at https://www.whitepages.com/suppression-requests' };
  }
}
