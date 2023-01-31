import { BrowserContext, expect, Page, test } from '@playwright/test';
import {
  createCodeLineV2Below,
  createStructuredInputBelow,
  getStructuredVarNames,
} from '../utils/page/Block';
import { setUp, waitForEditorToLoad } from '../utils/page/Editor';

// eslint-disable-next-line playwright/no-skipped-test
test.describe('Calculation Blocks v2', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;

  let lineNo = -1;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();
    lineNo = -1;
    await setUp(
      { page, context },
      {
        showChecklist: false,
        featureFlags: { CODE_LINE_NAME_SEPARATED: true },
      }
    );
    await waitForEditorToLoad(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Creates a structured input', async () => {
    await createStructuredInputBelow(page, 'Name1', '-1.23');
    lineNo += 1;

    await createCodeLineV2Below(page, 'Result', 'Name1 ');
    lineNo += 1;

    await expect(
      page.locator('[data-testid="number-result:-1.23"] >> nth=-1')
    ).toBeVisible();
  });

  test('Validates the variable name', async () => {
    // An existing name
    await createStructuredInputBelow(page, 'Name1', '123');
    lineNo += 1;

    await expect(getStructuredVarNames(page).nth(lineNo)).toHaveText(/Name2/);

    // Try creating an empty one, see it changed to Name2
    await createStructuredInputBelow(page, '', '10');
    lineNo += 1;

    await expect(getStructuredVarNames(page).nth(lineNo)).toHaveText(/Name3/);
  });

  test('lets you change units', async () => {
    await createStructuredInputBelow(page, 'Name4', '100');
    lineNo += 1;

    await page
      .locator('[data-testid="structured-input-units-trigger"] >> nth=-1')
      .click();

    await page
      .locator('[data-testid="structured-input-unit-percentage"]')
      .click();

    await createCodeLineV2Below(page, 'Resul2', '30 + Name4');
    lineNo += 1;

    // 30 + 100% = 60
    await expect(
      page.locator('[data-testid="number-result:60"] >> nth=-1')
    ).toBeVisible();
  });
});
