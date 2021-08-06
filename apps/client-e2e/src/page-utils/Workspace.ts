import { withNewUser } from '../utils';

export async function setUp() {
  await withNewUser();
  await page.goto('/');
  await page.waitForNavigation({ url: '**/workspaces/**' });
  await page.waitForSelector('.test-workspace');
}

export async function getPadList() {
  const links = await page.$$('a[href*="/pads/"]');
  const pads = [];
  for (const link of links) {
    pads.push({
      name: await link.textContent(),
      href: await link.getAttribute('href'),
    });
  }
  return pads;
}
