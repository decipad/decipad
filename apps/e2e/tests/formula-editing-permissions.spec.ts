import { BrowserContext, expect, Page, test } from '@playwright/test';
import {
  navigateToNotebook,
  setUp,
  waitForEditorToLoad,
  waitForNotebookToLoad,
} from '../utils/page/Editor';
import {
  createWorkspace,
  importNotebook,
  snapshot,
  withTestUser,
  Timeouts,
} from '../utils/src';
import notebookSource from '../__fixtures__/004-testing-edit-permissions.json';

export const typeTest = (
  currentPage: Page,
  structuredInput: string,
  structuredOutput: string,
  advancedInput: string,
  advancedOutput: string
) =>
  test.step('Trying to add text to formulas', async () => {
    // Testing structured formula
    await currentPage.getByTestId('codeline-code').type(structuredInput);
    await expect(
      currentPage.getByTestId('codeline-code').getByText(structuredOutput)
    ).toBeVisible();

    // Testing advanced formula
    await currentPage.getByTestId('code-line').type(advancedInput);
    await expect(
      currentPage.getByTestId('code-line').getByText(advancedOutput)
    ).toBeVisible();
  });

test.describe('Loading and snapshot of big notebook', () => {
  test.describe.configure({ mode: 'serial' });

  let publishedNotebookPage: Page;
  let notebookId: string;
  let workspaceId: string;
  let page: Page;
  let context: BrowserContext;
  let incognito: BrowserContext;
  let randomUser: BrowserContext;
  test.beforeAll(async ({ browser }) => {
    page = await browser.newPage();
    context = await page.context();
    incognito = await browser.newContext();
    randomUser = await browser.newContext();

    await setUp(
      { page, context },
      {
        createAndNavigateToNewPad: false,
      }
    );
    workspaceId = await createWorkspace(page);
    notebookId = await importNotebook(
      workspaceId,
      Buffer.from(JSON.stringify(notebookSource), 'utf-8').toString('base64'),
      page
    );
  });

  test.afterAll(async () => {
    await page.close();
  });

  test('Modifying formulas as owner and publishing it', async () => {
    await navigateToNotebook(page, notebookId);
    await waitForEditorToLoad(page);
    // Testing structured formula
    await expect(page.getByTestId('codeline-code')).toBeEditable();
    await expect(page.getByTestId('code-line')).toBeEditable();
  });

  test('Publish notebook and navigate to it', async () => {
    await page.getByRole('button', { name: 'Publish' }).click();
    await page.locator('[aria-roledescription="enable publishing"]').click();
    await page.waitForSelector('[data-test-id="copy-published-link"]');
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(Timeouts.chartsDelay);
    await snapshot(page as Page, 'Notebook: Editing Permissions');

    await page.waitForSelector('[data-test-id="copy-published-link"]');

    publishedNotebookPage = await randomUser.newPage();

    await withTestUser({ context: randomUser, page: publishedNotebookPage });

    await navigateToNotebook(publishedNotebookPage, notebookId);

    await waitForNotebookToLoad(publishedNotebookPage);
    // make sure screenshot is captured
    expect(publishedNotebookPage).toBeDefined();
  });

  test('random user tries to edit', async () => {
    await typeTest(publishedNotebookPage, '3', '429', '3', '42');
  });

  test('incognito tries to edit', async () => {
    publishedNotebookPage = (await incognito.newPage()) as Page;

    await navigateToNotebook(publishedNotebookPage, notebookId);
    await waitForNotebookToLoad(publishedNotebookPage);
    // make sure screenshot is captured
    expect(publishedNotebookPage).toBeDefined();
    await typeTest(publishedNotebookPage, '3', '429', '3', '42');
  });
});
