import { Page } from 'playwright';
import { URL } from 'url';

export function isOnPlayground(page: Page | URL): boolean {
  const url = page instanceof URL ? page : new URL(page.url());
  return url.pathname.match(/embed/) !== null;
}

export async function navigateToPlayground(page: Page) {
  if (!isOnPlayground(page as Page)) {
    await page.goto('/embed');
    if (!isOnPlayground(page as Page)) {
      await page.waitForNavigation({
        url: isOnPlayground,
      });
    }
  }
}
