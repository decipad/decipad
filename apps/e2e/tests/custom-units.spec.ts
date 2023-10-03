import { BrowserContext, expect, Page, test } from '@playwright/test';
import { focusOnBody, setUp, keyPress } from '../utils/page/Editor';
import { createCodeLineV2Below } from '../utils/page/Block';
import {
  createTable,
  writeInTable,
  addColumnUnit,
  getFromTable,
} from '../utils/page/Table';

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

  test('creates table with units', async () => {
    await focusOnBody(page);
    await createTable(page);
    await addColumnUnit(page, 1, 'bananas');
    // second column
    await writeInTable(page, '1', 1, 1);
    expect(await getFromTable(page, 1, 1)).toBe('1 bananas');
    await writeInTable(page, '2', 2, 1);
    expect(await getFromTable(page, 2, 1)).toBe('2 bananas');
    await writeInTable(page, '3', 3, 1);
    expect(await getFromTable(page, 3, 1)).toBe('3 bananas');
  });

  test('creates structured input with custom unit', async () => {
    await createCodeLineV2Below(page, 'Custom', '1');
    await page.getByTestId('unit-picker-button').click();
    await page.getByPlaceholder('Add custom unit').click();

    // ensure the button is disabled if the user doesn't enter any unit
    await expect(page.getByTestId('advanced_unit_button')).toBeDisabled();

    await page.keyboard.type('apples');

    // ensure the button is enabled if the user enters a valid unit
    await expect(page.getByTestId('advanced_unit_button')).toBeEnabled();

    await keyPress(page, 'Enter');
    await expect(page.getByText('apples')).toBeVisible();
  });
});
