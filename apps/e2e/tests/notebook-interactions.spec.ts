import { expect, test } from '@playwright/test';
import { PlaywrightManagerFactory } from './manager';
import { focusOnBody } from '../utils/page/Editor';
import { Timeouts } from '../utils/src';

test.describe('notebook basic interactions @editor', () => {
  test.afterEach(async ({ page }) => {
    await page.close();
  });

  test('notebook undo', async ({ page }) => {
    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await test.step('undo keyboard shortcuts', async () => {
      await focusOnBody(page);
      await page.keyboard.type('Hello');

      const text = page.locator('text="Hello"');

      await expect(text).toBeVisible();

      await page.keyboard.press('Control+z');
      await expect(text).toBeHidden();

      await page.keyboard.press('Control+Shift+z');
      await expect(text).toBeVisible();
    });
  });

  test(`validate multiple clicks don't crash editor`, async ({ page }) => {
    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await focusOnBody(page);
    await page.keyboard.insertText('test test test');

    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.typing);

    await page.getByText('test test test').dblclick();
    await page.getByText('test test test').dblclick();
    await page.keyboard.press('Backspace');
    await expect(page.getByText('Contact support')).toBeHidden();
  });

  test('can create a heading', async ({ page }) => {
    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await focusOnBody(page);
    await page.keyboard.press('Enter');
    await page.keyboard.type('# Heading');
    await page.keyboard.press('Enter');
    await expect(page.locator('svg title:has-text("Hide")')).toHaveCount(0);
    await page.keyboard.type('The sentence meaning of life.');
    await page.locator('[data-slate-editor] h2').waitFor();
    await page.getByTestId('drag-handle').nth(1).click();
    await page.getByRole('menuitem').getByText('Hide from reader').click();
    await expect(page.locator('svg title:has-text("Hide")')).toHaveCount(1);
  });

  test('inserts a link using markdown syntax', async ({ page }) => {
    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await focusOnBody(page);
    await page.keyboard.type('[text](https://example.com/)');
    const locator = page.locator('a').filter({ hasText: 'text' });
    await expect(locator).toHaveAttribute('href', 'https://example.com/');
  });

  test('inserts a magic number', async ({ page }) => {
    const manager = await PlaywrightManagerFactory(page);
    await manager.CreateAndNavNewNotebook();

    await focusOnBody(page);
    await page.keyboard.press('Enter');

    await manager.StructuredInput.Create('Foo', '4');

    await manager.SelectLastParagraph();
    await page.keyboard.type('The sentence meaning of life is %Foo%');
    await expect(
      page.getByText('The sentence meaning of life is 4Foo')
    ).toBeVisible();
  });
});
