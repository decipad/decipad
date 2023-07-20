import { BrowserContext, expect, Page, test } from '@playwright/test';
import { focusOnBody, setUp } from '../utils/page/Editor';
import {
  createTable,
  getFromTable,
  openColTypeMenu,
  writeInTable,
} from '../utils/page/Table';
import { Timeouts } from '../utils/src/timeout';
import { createCodeLineV2Below } from '../utils/page/Block';

test.describe('Check references break', () => {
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

  test('Created Formulas', async () => {
    await createCodeLineV2Below(page, 'MyVariable', '1 + 1');
    await expect(
      page.getByTestId('codeline-code').last().getByTestId('code-line-result:2')
    ).toBeVisible();
  });

  test('checks for errors', async () => {
    expect(await page.getByTestId('code-line-warning').count()).toBe(0);
  });

  test('reload page', async () => {
    page.reload();
  });

  test('hide and show table', async () => {
    await page.getByTestId('segment-button-trigger-table').click();
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.syncDelay);
    await page.getByTestId('segment-button-trigger-table').click();
  });

  test('checks for again', async () => {
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.syncDelay);
    // check that no calculations broke due to broken asl
    expect(await page.getByTestId('code-line-warning').count()).toBe(0);
  });
});
