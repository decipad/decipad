import { BrowserContext, expect, Page, test } from '@playwright/test';
import {
  getPadName,
  navigateToNotebook,
  navigateToNotebookWithClassicUrl,
  setUp,
  waitForEditorToLoad,
} from '../utils/page/Editor';
import {
  createWorkspace,
  importNotebook,
  snapshot,
  withTestUser,
} from '../utils/src';
import notebookSource from '../__fixtures__/001-notebook';

test.describe('Loading and snapshot of big notebook', () => {
  test.describe.configure({ mode: 'serial' });

  let publishedNotebookLink: string;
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
      JSON.stringify(notebookSource),
      page
    );
  });

  test('navigates to notebook and loads it', async () => {
    await navigateToNotebook({ page }, notebookId);
    // some time for the notebook to render
    await waitForEditorToLoad({ page });
    expect(await getPadName({ page })).toBe(
      'Everything, everywhere, all at once'
    );

    expect(
      await page.$(
        'text=You can change the participation and multiplier above, and it will be reflected in the calculation below'
      )
    ).toBeDefined();

    await page.pause();
    await page.waitForSelector('text="This is a string"');

    await snapshot(page as Page, 'Notebook: All elements');
  });

  test('old-style URLs work and pass on search params', async () => {
    await navigateToNotebookWithClassicUrl(
      { page },
      notebookId,
      '?searchParam=foo'
    );
    // some time for the notebook to render
    await waitForEditorToLoad({ page });
    expect(await getPadName({ page })).toBe(
      'Everything, everywhere, all at once'
    );
    expect(new URL(page.url()).searchParams.get('searchParam')).toEqual('foo');
  });

  test('navigates to published notebook link', async () => {
    const linkSelector = 'text=//n/Everything-everywhere-all-at-once/';
    await page.click('button:has-text("Publish")');
    await page.click('[aria-roledescription="enable publishing"]');

    await page.waitForSelector(linkSelector);

    publishedNotebookLink = await page.innerText(linkSelector);
    expect(publishedNotebookLink.length).toBeGreaterThan(0);
    publishedNotebookPage = await randomUser.newPage();

    await withTestUser({ context: randomUser, page: publishedNotebookPage });

    await publishedNotebookPage.goto(publishedNotebookLink);
    await waitForEditorToLoad({ page: publishedNotebookPage });
    // make sure screenshot is captured
    expect(page).toBeDefined();
  });

  test('navigates to published notebook link incognito', async () => {
    publishedNotebookPage = (await incognito.newPage()) as Page;

    await publishedNotebookPage.goto(publishedNotebookLink);
    await waitForEditorToLoad({ page: publishedNotebookPage });
    // make sure screenshot is captured
    expect(publishedNotebookPage).toBeDefined();

    // Magic numbers are delayed
    await page.waitForSelector('text="This is a string"');

    await snapshot(
      publishedNotebookPage,
      'Notebook: Published mode (incognito)',
      {
        mobile: true,
      }
    );
  });
});
