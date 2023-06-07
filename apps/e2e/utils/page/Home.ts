import { app } from '@decipad/config';
import { Page } from '@playwright/test';

export const signOut = async (page: Page) => {
  await page.goto(`${app().urlBase}/api/clear`);
  await page.waitForSelector('text=cleared');
};

export async function setUp(page: Page) {
  await signOut(page);
  await Promise.all([page.goto('/'), page.waitForEvent('load')]);
}
