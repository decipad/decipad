import { Page } from 'playwright';
import { URL } from 'url';

function isOnPlayground(p: Page | URL): boolean {
  const url = p instanceof URL ? p : new URL(p.url());
  return url.pathname.match(/playground/) !== null;
}

export async function navigateToPlayground() {
  if (!isOnPlayground(page as unknown as Page)) {
    await page.goto('/playground');
    if (!isOnPlayground(page as unknown as Page)) {
      await page.waitForNavigation({
        url: isOnPlayground,
      });
    }
  }
}
