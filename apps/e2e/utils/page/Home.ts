import { Page } from 'playwright';

export async function setUp(page: Page) {
  await Promise.all([page.goto('/'), page.waitForEvent('load')]);
}
