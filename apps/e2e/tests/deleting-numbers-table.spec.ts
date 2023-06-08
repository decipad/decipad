import { BrowserContext, Page, test, expect } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { Timeouts, createWorkspace } from '../utils/src';
import { clickCell, writeInTable } from '../utils/page/Table';

test.describe('Make sure deleting decimals does not break parsing', () => {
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

  test('Creates a table and sets a value', async () => {
    // Creates a table and fills it
    await page.getByTestId('paragraph-content').last().fill('/');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page.getByTestId('menu-item-table').click();

    await writeInTable(page, '13.21', 1);
    await page.getByTestId('table-column-menu-button').first().click();
    await page.getByTestId('trigger-menu-item').click();
    await page.getByText('Currency').click();
    await page.getByText('GBP').click();
  });

  test('Causes error by deleting values', async () => {
    await clickCell(page, 1);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Backspace');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Backspace');
    await clickCell(page, 2);
    await clickCell(page, 1);
    await page.getByText('13.').hover();
    await expect(page.getByText('Cannot parse')).toBeVisible();
    await page.pause();
  });
});
