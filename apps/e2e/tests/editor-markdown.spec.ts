import { expect, test } from '@playwright/test';
import {
  focusOnBody,
  goToPlayground,
  waitForEditorToLoad,
} from '../utils/page/Editor';

test.describe('Editor markdown marks', () => {
  test.beforeEach(async ({ page }) => {
    await goToPlayground({ page });
    await waitForEditorToLoad({ page });
  });

  test('inserts a link using markdown syntax', async ({ page }) => {
    await focusOnBody({ page });
    await page.keyboard.type('[text](https://example.com/)');
    const textElement = (await page.$('"text"'))!;
    const linkElement = await textElement.evaluateHandle(
      (text: HTMLElement) => text.closest('a')!
    );
    expect(await linkElement.getAttribute('href')).toEqual(
      'https://example.com/'
    );
  });
});
