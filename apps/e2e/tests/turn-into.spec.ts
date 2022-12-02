import { BrowserContext, expect, Page, test } from '@playwright/test';
import { createInputBelow } from '../utils/page/Block';
import { keyPress, setUp, waitForEditorToLoad } from '../utils/page/Editor';

test.describe('Turn Into', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;

  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();
    await setUp({ page, context });
    await waitForEditorToLoad(page);
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Calculates 1 + 1', async () => {
    await keyPress(page, 'ArrowDown');
    await createInputBelow(page, 'Input1', 'true');

    await expect(await page.getByRole('slider')).not.toBeVisible();
    await expect(await page.getByRole('checkbox')).not.toBeVisible();

    await page.click('[data-testid=drag-handle]');
    await page.locator('role=menuitem', { hasText: 'turn into' }).hover();
    await page.locator('role=menuitem', { hasText: 'slider' }).click();

    await expect(await page.getByRole('slider')).toBeVisible();

    await page.click('[data-testid=drag-handle]');
    await page.locator('role=menuitem', { hasText: 'turn into' }).hover();
    await page.locator('role=menuitem', { hasText: 'toggle' }).click();

    await expect(await page.getByRole('checkbox')).toBeVisible();
  });
});
