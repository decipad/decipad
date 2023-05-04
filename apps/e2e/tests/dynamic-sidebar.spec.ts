import { BrowserContext, expect, Page, test } from '@playwright/test';
import { setUp } from '../utils/page/Editor';

test.describe('Dynamic sidebar', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();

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

  test('navigation has 4 buttons', async ({ page }) => {
    const nav_btns = await page.locator(
      '[data-testid="dynamic-sidebar_nav"] > button'
    );
    expect(nav_btns).toHaveCount(4);
  });

  test('can search commands', async ({ page }) => {
    await page.getByTestId('dynamic-sidebar_nav').nth(0).click();
    await expect(
      page.locator('[data-testid="sidebar-menu-item-table"]')
    ).toBeVisible();
    await page.getByTestId('dynamic-sidebar__search').focus;
    await page.keyboard.type('formula');
    await expect(
      page.locator('[data-testid="sidebar-menu-item-table"]')
    ).toBeHidden();
  });
});
