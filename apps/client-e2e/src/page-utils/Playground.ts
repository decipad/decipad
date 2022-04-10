import { Page } from 'playwright';
import { URL } from 'url';

function isOnPlayground(p: Page | URL = page as unknown as Page): boolean {
  const url = p instanceof URL ? p : new URL(p.url());
  return url.pathname.match(/playground/) !== null;
}

export async function navigateToPlayground() {
  if (!isOnPlayground()) {
    await page.goto('/playground');
    if (!isOnPlayground()) {
      await page.waitForNavigation({
        url: isOnPlayground,
      });
    }
  }
}
