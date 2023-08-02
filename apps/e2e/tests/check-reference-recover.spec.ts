import { BrowserContext, expect, Page, test } from '@playwright/test';
import { createCodeLineV2Below } from '../utils/page/Block';
import { setUp, waitForEditorToLoad } from '../utils/page/Editor';
import { Timeouts } from '../utils/src';

// eslint-disable-next-line playwright/no-skipped-test
test.describe('Check broken reference recover', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = page.context();
    await setUp({ page, context });
    await waitForEditorToLoad(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Creates formula', async () => {
    await createCodeLineV2Below(page, 'MyVariable', '1 + 1');
    await expect(
      page.getByTestId('codeline-code').last().getByTestId('code-line-result:2')
    ).toBeVisible();
  });

  test('Ensures variable name is unique', async () => {
    await createCodeLineV2Below(page, 'MyVariable', '');
    // Expected behavior is that the codeline-code will turn MyVariable to MyVariable2
    await expect(page.getByText('MyVariable2', { exact: true })).toBeVisible();
  });

  test('Renames to use the same name', async () => {
    // Click the varname (we default to the code itself)
    await page.dblclick(
      '[data-slate-editor] [data-testid="codeline-varname"] >> nth=-1'
    );

    await page.keyboard.type('MyVariable');
  });

  test('deletes first formula', async () => {
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.chartsDelay);
    await page.locator('article').getByTestId('drag-handle').nth(0).click();

    page.getByRole('menuitem', { name: 'Delete Delete' }).waitFor();
    await page.getByRole('menuitem', { name: 'Delete Delete' }).click();
  });

  test('checks for errors', async () => {
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.chartsDelay);

    // note: This will stop picking up errors if we change the icon of errors
    const hasCodelineErrors = page.locator(
      'output span >svg title:has-text("Warning")'
    );

    const cEC = await hasCodelineErrors.count();

    // See if it has errors in calculations
    expect.soft(cEC, `calculation errors`).toBe(0);
  });
});
