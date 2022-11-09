import { BrowserContext, expect, Page, test } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { snapshot } from '../utils/src';

test.describe('Loading and snapshot of big notebook', () => {
  let page: Page;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();

    await setUp({ page, context });
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('screenshots the slash commands', async () => {
    await page.keyboard.press('Enter');
    await page.keyboard.type('hello world');
    await page.keyboard.press('Enter');
    await page.keyboard.type('/');

    const linkSelector = 'text=Calculations';

    await page.pause();
    const calculations = await page.$(linkSelector);
    expect(calculations).toBeTruthy();

    expect(await page.$$('[data-slate-editor] p')).toHaveLength(3);

    await snapshot(page as Page, 'Notebook: Slash Command');

    await page.keyboard.press('Backspace');
  });
});
