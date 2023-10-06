import { BrowserContext, expect, Page, test } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { createInputBelow, createSliderBelow } from 'apps/e2e/utils/page/Block';
import { createTable } from 'apps/e2e/utils/page/Table';

test.describe('Creating a basic model', () => {
  let page: Page;
  let context: BrowserContext;

  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = page.context();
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

  test('Set editor title', async () => {
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('Compound Interest Calculator');
    const title = await page.getByTestId('editor-title').textContent();
    expect(title).toBe('Compound Interest Calculator');
  });

  test('Create input fields', async () => {
    await createInputBelow(page, 'InitialInvestment', '£1000');
    await page.keyboard.press('Enter');
    await createInputBelow(page, 'MonthlyContribution', '£100');
    await createSliderBelow(page, 'InterestRate', '5%', {
      min: 0,
      max: 100,
      step: 1,
    });
  });

  test('Create Table', async () => {
    createTable(page);
  });
});
