import { BrowserContext, expect, Page, test } from '@playwright/test';
import { setUp } from '../utils/page/Editor';

test.describe('Section creation', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();

    await setUp(
      { page, context },
      {
        createAndNavigateToNewPad: false,
      }
    );
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Creating a new section', async () => {
    await page
      .getByRole('listitem')
      .filter({ hasText: 'PlusNew Section' })
      .getByRole('button', { name: 'lefty' })
      .click();
    await page.getByPlaceholder('My section').click();
    await page.getByPlaceholder('My section').fill('Test');
    await page
      .locator(
        '.css-1wbwt3h--ColorPicker--styles--ColorPicker--ColorPicker > .css-1dxf72u--ColorPicker--iconWrapperStyles'
      )
      .click();
    await page.getByRole('button', { name: 'Create Section' }).click();
    await expect(
      page
        .getByRole('listitem')
        .filter({ hasText: 'Test' })
        .getByRole('link', { name: 'lefty' })
    ).toBeVisible();
  });

  test('Cancelling a new section', async () => {
    await page
      .getByRole('listitem')
      .filter({ hasText: 'PlusNew Section' })
      .getByRole('button', { name: 'lefty' })
      .click();
    await page.getByPlaceholder('My section').click();
    await page.getByPlaceholder('My section').fill('Test2');
    await page
      .locator('.css-1wbwt3h--ColorPicker--styles--ColorPicker--ColorPicker')
      .click();
    await page.getByRole('button').filter({ hasText: 'Close' }).click();
    await expect(
      page
        .getByRole('listitem')
        .filter({ hasText: 'Test2' })
        .getByRole('link', { name: 'lefty' })
    ).not.toBeVisible();
  });
});
