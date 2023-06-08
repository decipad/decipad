import { BrowserContext, Page, test, expect } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { Timeouts, createWorkspace } from '../utils/src';
import { writeInTable, addColumn } from '../utils/page/Table';

test.describe('Make sure auto-complete works', () => {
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

    await createWorkspace(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Creates a table and creates a formula', async () => {
    // Creates a table and fills it
    await page.getByTestId('paragraph-content').last().fill('/');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page.getByTestId('menu-item-table').click();
    await page.getByTestId('table-name-input').fill('TestOne');

    await page.getByText('Column1').fill('name');
    await page.getByText('Column2').fill('revenue');
    await page.getByText('Column3').fill('total');

    await writeInTable(page, 'one', 1);
    await writeInTable(page, 'two', 2);
    await writeInTable(page, 'three', 3);

    await writeInTable(page, '1', 1, 1);
    await writeInTable(page, '2', 2, 1);
    await writeInTable(page, '3', 3, 1);

    // Creates formula and fills it
    await page.getByTestId('paragraph-content').last().fill('/');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page.getByTestId('menu-item-structured-code-line').click();
    await page.getByTestId('codeline-code').fill('100');
    await page.getByTestId('codeline-varname').dblclick();
    await page.keyboard.press('Backspace');
    await page.keyboard.type('revenue');
  });

  test('Checks if the revenue variable is linked properly', async () => {
    await page.getByTestId('paragraph-content').last().fill('/');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page.getByTestId('menu-item-structured-code-line').click();
    await page.getByTestId('codeline-code').last().fill('revenue');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page
      .getByTestId('autocomplete-group:Variables')
      .getByTestId('autocomplete-item:revenue')
      .click();
    await expect(
      page.getByTestId('codeline-code').last().getByText('100')
    ).toBeVisible();
  });

  test('Enter table formula and checks for proper output', async () => {
    await writeInTable(page, '=', 1, 2);
    await page.getByTestId('code-line').last().fill('revenue');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page
      .getByTestId('autocomplete-group:Variables')
      .getByTestId('autocomplete-item:revenue')
      .click();
    await page.getByTestId('code-line').last().click();
    await page.keyboard.type(' + revenu');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page
      .getByTestId('autocomplete-group:TestOne')
      .getByTestId('autocomplete-item:revenue')
      .click();

    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.tableDelay);
    await expect(
      page.getByTestId('editor-table').getByTestId('number-result:101')
    ).toBeVisible();
  });

  test('New table with revenueNew', async () => {
    // Creates a new formula for RevenueNew
    await page.getByTestId('paragraph-content').last().click();
    await page.getByTestId('paragraph-content').last().fill('/');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page.getByTestId('menu-item-structured-code-line').click();
    await page.getByTestId('codeline-code').last().fill('100');
    await page.getByTestId('codeline-varname').last().dblclick();
    await page.keyboard.press('Backspace');
    await page.keyboard.type('revenueNew');

    // Creates a new table and fills it
    await page.getByTestId('paragraph-content').last().fill('/');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page.getByTestId('menu-item-table').click();
    await page.getByTestId('table-name-input').last().fill('TestTwo');

    await page.getByText('Column1').fill('name');
    await page.getByText('Column2').fill('RevenueNew');
    await page.getByText('Column3').fill('total');

    await writeInTable(page, 'one', 1, 0, 'TestTwo');
    await writeInTable(page, 'two', 2, 0, 'TestTwo');
    await writeInTable(page, 'three', 3, 0, 'TestTwo');

    await writeInTable(page, '1', 1, 1, 'TestTwo');
    await writeInTable(page, '2', 2, 1, 'TestTwo');
    await writeInTable(page, '3', 3, 1, 'TestTwo');
  });

  test('Tests formulas with RevenueNew table', async () => {
    // Checks sum()
    await writeInTable(page, '=', 1, 2, 'TestTwo');
    await page.getByTestId('code-line').last().click();
    await page.keyboard.type('sum(RevenueNew)');

    // Checks previous()
    await addColumn(page, 'TestTwo');
    await writeInTable(page, '=', 1, 3, 'TestTwo');
    await page.getByTestId('code-line').last().click();
    await page.keyboard.type('(RevenueNew / previous(0, RevenueNew)) - 1 in %');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.tableDelay);
    // Any error in the formulas will fail this test
    await expect(page.getByTitle('Error')).toBeHidden();
  });
});
