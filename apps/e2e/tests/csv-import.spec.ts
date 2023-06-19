import { BrowserContext, Page, expect, test } from '@playwright/test';
import { setUp } from '../utils/page/Editor';
import { Timeouts } from '../utils/src';

test.describe('Testing CSV imports', () => {
  test.describe.configure({ mode: 'serial' });

  let page: Page;
  let context: BrowserContext;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    // Search bar hidden under 1280
    page.setViewportSize({ width: 1300, height: 720 });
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

  test('Importing CSV through csv panel', async () => {
    await page.getByTestId('paragraph-content').last().fill('/c');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.menuOpenDelay);
    await page.getByTestId('menu-item-upload-csv').first().click();
    await page.getByRole('button', { name: 'Choose file' }).first().click();
    await page.getByTestId('text-icon-button:Embed link').click();
    await page
      .getByTestId('upload-link-input')
      .fill(
        'https://docs.google.com/spreadsheets/d/e/2PACX-1vRlmKKmOm0b22FcmTTiLy44qz8TPtSipfvnd1hBpucDISH4p02r3QuCKn3LIOe2UFxotVpYdbG8KBSf/pub?gid=0&single=true&output=csv'
      );
    await page.getByTestId('embed-csv-button').click();
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.computerDelay);
    await expect(
      page.getByTestId('live-code').getByTestId('loading-animation')
    ).toBeHidden();
  });
});
