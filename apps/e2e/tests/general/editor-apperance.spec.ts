import { expect, test } from '@playwright/test';
import { setUp, waitForEditorToLoad } from 'apps/e2e/utils/page/Editor';

test.describe('Editor appearance for various edge cases', () => {
  test.beforeEach(async ({ page, context }) => {
    await setUp({ page, context });
    await waitForEditorToLoad(page);
  });

  test('Sidebar appears open to new users', async ({ context, page }) => {
    await setUp({ page, context });
    await waitForEditorToLoad(page);

    const sidebar = page.getByTestId('editor-sidebar');

    await expect(sidebar).toBeVisible();
  });
  // test('Sidebar is hidden for readers that arent logged in');
  // test('Sidebar is hidden for readers that are logged in');
  // test('Users sidebar close/open preference persists');
});
