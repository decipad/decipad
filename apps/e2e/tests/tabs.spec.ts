import { BrowserContext, Page, test, expect } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { createTab, getTabName } from 'apps/e2e/utils/page/Tab';

test.describe('Test notebooks using multiple tabs', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = page.context();

    await setUp(
      { page, context },
      {
        createAndNavigateToNewPad: true,
      }
    );
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Create a new tab', async () => {
    await createTab(page, 'Tab 1');
    await createTab(page, 'Tab 2');

    expect(await getTabName(page, 0)).toContain('Tab');
    expect(await getTabName(page, 1)).toContain('Tab 1');
    expect(await getTabName(page, 2)).toContain('Tab 2');
  });
});
