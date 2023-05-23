import { BrowserContext, expect, Page, test } from '@playwright/test';
import notebookSource from '../__fixtures__/004-testing-edit-permissions.json';
import {
  navigateToNotebook,
  setUp,
  waitForEditorToLoad,
  waitForNotebookToLoad,
} from '../utils/page/Editor';
import { createWorkspace, importNotebook, withTestUser } from '../utils/src';

export const typeTest = (currentPage: Page) =>
  test.step('Trying to add text to formulas', async () => {
    await currentPage.getByTestId('codeline-code').type(structuredInput);
  });

test.describe('Loading reference notebook', () => {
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

  test('Wait for editor to be ready', async () => {
    await navigateToNotebook(page, notebookId);
    await waitForEditorToLoad(page);
    await expect(
      page.getByTestId('[data-test-id="editor-table"]')
    ).toBeDefined();
    // can this person write on the formula? e.g. +2 -> answer, yes
  });

  test('Publish notebook and navigate to it', async () => {
    await page.getByRole('button', { name: 'Publish' }).click();
    await page.locator('[aria-roledescription="enable publishing"]').click();
    await page.waitForSelector('[data-test-id="copy-published-link"]');

    publishedNotebookPage = await randomUser.newPage();

    await withTestUser({ context: randomUser, page: publishedNotebookPage });

    await navigateToNotebook(publishedNotebookPage, notebookId);

    await waitForNotebookToLoad(publishedNotebookPage);
    expect(publishedNotebookPage).toBeDefined();
  });

  test('random user tries to edit', async () => {
    // can this person write on the formula? e.g. +2 -> answer, no, sry.
    await typeTest(publishedNotebookPage, '3', '429', '3', '42');
  });

  test('incognito tries to edit', async () => {
    publishedNotebookPage = (await incognito.newPage()) as Page;

    await navigateToNotebook(publishedNotebookPage, notebookId);
    await waitForNotebookToLoad(publishedNotebookPage);
    expect(publishedNotebookPage).toBeDefined();
    // can this person write on the formula? e.g. +2 -> answer, no, no way jose
    await typeTest(publishedNotebookPage, '3', '429', '3', '42');
  });
});
