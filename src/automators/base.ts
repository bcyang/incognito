import { chromium, Browser, Page } from 'playwright';

export interface AutomatorOptions {
  headless?: boolean;
}

export abstract class BaseAutomator {
  protected browser: Browser | null = null;
  protected page: Page | null = null;

  constructor(protected options: AutomatorOptions = { headless: true }) {}

  async init() {
    this.browser = await chromium.launch({ 
      headless: this.options.headless,
      args: [
        '--disable-blink-features=AutomationControlled',
        '--disable-infobars',
        '--window-position=0,0',
        '--ignore-certificate-errors',
        '--ignore-certificate-errors-spki-list',
        '--disable-setuid-sandbox',
        '--no-sandbox',
      ] 
    });
    const context = await this.browser.newContext({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      extraHTTPHeaders: {
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      }
    });
    this.page = await context.newPage();
    
    await this.page.addInitScript(() => {
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
      // @ts-ignore
      navigator.languages = ['en-US', 'en'];
      // @ts-ignore
      navigator.plugins = [1, 2, 3];
    });
  }

  async sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async screenshot(name: string) {
    if (this.page) {
      const path = `debug_${name}.png`;
      await this.page.screenshot({ path });
      console.log(`  [DEBUG] Screenshot saved to ${path}`);
    }
  }

  abstract execute(pii: any): Promise<{ success: boolean; details: string }>;
}
