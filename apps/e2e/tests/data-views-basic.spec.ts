import { BrowserContext, expect, Page, test } from '@playwright/test';
import { focusOnBody, setUp } from '../utils/page/Editor';
import { createTable, writeInTable } from '../utils/page/Table';

test.describe('Charts', () => {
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

  test('fills table', async () => {
    // first column
    await writeInTable(page, 'Imports', 1, 0);
    await writeInTable(page, 'Hydro, wind and solar', 2, 0);
    await writeInTable(page, 'Bioenergy', 3, 0);

    // second column
    await writeInTable(page, '0.68%', 1, 1);
    await writeInTable(page, '3.02%', 2, 1);
    await writeInTable(page, '9.32%', 3, 1);
  });

  test('creates a data view', async () => {
    await page.locator('text=Create view').click();

    await page.evaluate(() =>
      window.scrollTo(0, document.body.scrollHeight * 2)
    );
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(1000);
    const dataViewContent = await page
      .locator('[class*=plotBlockStyles]')
      .screenshot();

    expect(dataViewContent).toMatchSnapshot('initial-pie-chart.png');
  });
});
