import { BrowserContext, expect, Page, test } from '@playwright/test';
import { focusOnBody, setUp, keyPress } from '../utils/page/Editor';
import { createCodeLineV2Below } from '../utils/page/Block';
import { createTable, writeInTable, addColumnUnit } from '../utils/page/Table';

test.describe('Tests Custom Units', () => {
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

  test('creates table', async () => {
    await focusOnBody(page);
    await createTable(page);
  });

  test('updates second column units', async () => {
    await addColumnUnit(page, 1, 'bananas');
  });

  test('fills table ands checks for custum units', async () => {
    // second column
    await writeInTable(page, '1', 1, 1);
    await writeInTable(page, '2', 2, 1);
    await writeInTable(page, '3', 3, 1);
    const locator = page.locator('span[data-unit="bananas"]');
    expect(await locator.count()).toBe(3);
  });

  test('Created Structured Input with Custom unit', async () => {
    await createCodeLineV2Below(page, 'Custom', '1');
    await expect(
      page.getByTestId('codeline-code').last().getByTestId('code-line-result:1')
    ).toBeVisible();
    await page
      .getByTestId('codeline-code')
      .last()
      .getByTestId('unit-picker-button')
      .click();
    await expect(page.getByPlaceholder('Add custom unit')).toBeVisible();
    await page.getByPlaceholder('Add custom unit').click();
    await page.keyboard.type('apples');
    await keyPress(page, 'Enter');
    await expect(
      page.getByTestId('codeline-code').last().getByTestId('code-line-result:1')
    ).toBeVisible();
    await expect(page.getByText('apples')).toBeVisible();
  });
});
