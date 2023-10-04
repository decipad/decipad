import { expect, Page, test } from '@playwright/test';
import {
  createToggleBelow,
  createDateBelow,
  createSliderBelow,
} from '../utils/page/Block';
import {
  focusOnBody,
  goToPlayground,
  keyPress,
  waitForEditorToLoad,
} from '../utils/page/Editor';

test.describe('Test Toggle Widget', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await goToPlayground(page);
    await waitForEditorToLoad(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('can create a toggle', async () => {
    await focusOnBody(page);
    await createToggleBelow(page, 'Input2');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByText('Input2')).toBeVisible();
    await expect(
      page.getByTestId('widget-editor').getByRole('checkbox')
    ).not.toBeChecked();
    await expect(
      page.getByText('false', { exact: true }).first()
    ).toBeVisible();
  });

  test('can turn on toggle', async () => {
    const widgetEditor = page.getByTestId('widget-editor');
    await page.getByTestId('toggle-cell-editor').click();
    await expect(widgetEditor.getByRole('checkbox')).toBeChecked();
    await expect(page.getByText('true', { exact: true }).first()).toBeVisible();
  });

  test('can turn off toggle', async () => {
    const widgetEditor = page.getByTestId('widget-editor');
    await page.getByTestId('toggle-cell-editor').click();
    await expect(widgetEditor.getByRole('checkbox')).not.toBeChecked();
    await expect(
      page.getByText('false', { exact: true }).first()
    ).toBeVisible();
  });
});

// FIXME: Cannot click on widget-input because date picker covers it
// eslint-disable-next-line playwright/no-skipped-test
test.describe.skip('Tests Date Widget', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await goToPlayground(page);
    await waitForEditorToLoad(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Test Date Widget', async () => {
    await keyPress(page, 'ArrowDown');
    await createDateBelow(page, 'Input3');

    await page.getByTestId('widget-input').click();
    await page.getByText('Today').click();

    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

    await expect(page.getByTestId('widget-input')).toContainText(formattedDate);
  });
});

test.describe('Tests Slider Widget', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    await goToPlayground(page);
    await waitForEditorToLoad(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Test Slider Widget', async () => {
    await keyPress(page, 'ArrowDown');
    await createSliderBelow(page, 'Input3', '$5 per hotdog');
    await page.getByRole('slider').click();
    await keyPress(page, 'ArrowRight');
    await expect(page.getByTestId('widget-input')).toContainText(
      '$6 per hotdog'
    );
  });
});
