import { BrowserContext, expect, Page, test } from '@playwright/test';
import { focusOnBody, setUp } from '../utils/page/Editor';
import {
  createTable,
  writeInTable,
  getFromTable,
  addColumn,
  removeColumn,
} from '../utils/page/Table';

test.describe('Basic Table', () => {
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

  test('creates 2 tables and names them', async () => {
    await focusOnBody(page);
    await createTable(page);
    await page.getByText('Table1', { exact: true }).dblclick();
    await page.keyboard.type('NewTableName');
    await expect(page.getByText('NewTableName')).toBeVisible();
    await createTable(page);
    await page.getByText('Table1', { exact: true }).dblclick();
    await page.keyboard.type('NewTableName2');
    await expect(page.getByText('NewTableName2')).toBeVisible();
  });

  test('fills first table', async () => {
    // first column
    await writeInTable(page, 'Imports', 1, 0, 'NewTableName');
    expect(await getFromTable(page, 1, 0, false, 'NewTableName')).toBe(
      'Imports'
    );
    await writeInTable(page, 'Hydro, wind and solar', 2, 0, 'NewTableName');
    await writeInTable(page, 'Bioenergy', 3, 0, 'NewTableName');

    // second column
    await writeInTable(page, '0.68%', 1, 1, 'NewTableName');
    expect(await getFromTable(page, 1, 1, false, 'NewTableName')).toBe('0.68%');
    await writeInTable(page, '3.02%', 2, 1, 'NewTableName');
    await writeInTable(page, '9.32%', 3, 1, 'NewTableName');
  });

  test('fills second table', async () => {
    await writeInTable(page, 'Imports', 1, 0, 'NewTableName2');
  });

  test('adds 2 columns to first table', async () => {
    await addColumn(page, 'NewTableName');
    await addColumn(page, 'NewTableName');
    await removeColumn(page, 3, 'NewTableName');
  });

  /*
  test('adds 2 columns to second table', async () => {
    await addColumn(page, 'NewTableName2');
    await addColumn(page, 'NewTableName2');
    await openColumnMenu(page, 4, 'NewTableName2');
  });
  */
});
