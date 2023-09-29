import stringify from 'json-stringify-safe';
import { BrowserContext, expect, Page, test } from '@playwright/test';
import {
  editorTitleLocator,
  navigateToNotebook,
  setUp,
  waitForEditorToLoad,
} from '../utils/page/Editor';
import { Timeouts, createWorkspace, importNotebook } from '../utils/src';
import notebookSource from '../__fixtures__/gallery/apple-model.json';

test.describe('Loading and snapshot of notebook with charts', () => {
  test.describe.configure({ mode: 'serial' });

  let notebookId: string;
  let workspaceId: string;
  let page: Page;
  let context: BrowserContext;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = page.context();

    await setUp({ page, context });
    workspaceId = await createWorkspace(page);
    notebookId = await importNotebook(
      workspaceId,
      Buffer.from(stringify(notebookSource), 'utf-8').toString('base64'),
      page
    );
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('navigates to notebook and loads it', async () => {
    await navigateToNotebook(page, notebookId);
    // some time for the notebook to render
    await waitForEditorToLoad(page);
    await expect(page.locator(editorTitleLocator())).toHaveText(
      '[Template] How much is Apple worth? Breaking down a DCF model.'
    );
  });

  test('check go to definition scrolls window', async () => {
    await page.locator('code').getByText('Historicals').nth(0).hover();
    const initialscrollPosition = await page.evaluate(() => {
      return window.scrollY;
    });
    await page.getByTestId('go-to-defenition').click();
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.syncDelay);

    const newscrollPosition = await page.evaluate(() => {
      return window.scrollY;
    });
    expect(initialscrollPosition !== newscrollPosition).toBeTruthy();
  });
});
