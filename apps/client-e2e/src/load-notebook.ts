import {
  BatchInfo,
  BrowserType,
  Configuration,
  DeviceName,
  Eyes,
  ScreenOrientation,
  Target,
  VisualGridRunner,
} from '@applitools/eyes-playwright';
import { Pad, User, WorkspaceRecord } from '@decipad/backendtypes';
import { Page } from 'playwright';
import {
  createNotebook,
  getPadName,
  navigateToNotebook,
  navigateToNotebookWithClassicUrl,
  setUp,
  waitForEditorToLoad,
} from './page-utils/Pad';
import { withNewUser } from './utils';
import notebookSource from './__fixtures__/001-notebook';

jest.setTimeout(120_000);

describe('load notebook', () => {
  let user: User;
  let sharedNotebookLink: string;
  let sharedNotebookPage: Page;
  let workspace: WorkspaceRecord;
  let notebook: Pad;
  // damn linter shut up
  let runner = new VisualGridRunner({
    testConcurrency: 5,
  });
  let eyes = new Eyes(runner);

  beforeAll(async () => {
    const userCreationResult = await setUp({
      createAndNavigateToNewPad: false,
    });
    user = userCreationResult.user;
    [workspace] = userCreationResult.workspaces;
  });

  beforeAll(async () => {
    notebook = await createNotebook({
      doc: notebookSource.children,
      user,
      workspace,
    });
  });

  beforeEach(async () => {
    runner = new VisualGridRunner({
      testConcurrency: 1,
    });
    eyes = new Eyes(runner);
    const configuration = new Configuration();
    configuration.setBatch(new BatchInfo('Notebook'));
    configuration.addBrowser(1024, 768, BrowserType.CHROME);
    configuration.addBrowser(800, 600, BrowserType.SAFARI);
    configuration.addDeviceEmulation(
      DeviceName.Pixel_2,
      ScreenOrientation.PORTRAIT
    );
    eyes.setConfiguration(configuration);
  });

  afterEach(async () => {
    await eyes.abort();
    const results = await runner.getAllTestResults(false);
    expect(
      results.getAllResults().every((t) => t.getTestResults().isPassed)
    ).toBe(true);
  });

  it('navigates to notebook and loads it', async () => {
    await navigateToNotebook(notebook.id);
    // some time for the notebook to render
    await page.waitForTimeout(1000);
    await waitForEditorToLoad();
    expect(await getPadName()).toBe('Everything, everywhere, all at once');

    expect(
      await page.$(
        'text=You can change the participation and multiplier above, and it will be reflected in the calculation below'
      )
    ).toBeDefined();

    expect(await page.$('text=756,869,701')).toBeDefined();
  });

  it('old-style URLs work and pass on search params', async () => {
    await navigateToNotebookWithClassicUrl(notebook.id, '?searchParam=foo');
    // some time for the notebook to render
    await page.waitForTimeout(1000);
    await waitForEditorToLoad();
    expect(await getPadName()).toBe('Everything, everywhere, all at once');
    expect(new URL(page.url()).searchParams.get('searchParam')).toEqual('foo');
    await eyes.open(page, 'Decipad', 'Notebook - All things');
    await eyes.check('Full Notebook', Target.window().fully());
    await eyes.close(false);
  });

  it('navigates to shared notebook link', async () => {
    const linkSelector = 'text=//n/Everything-everywhere-all-at-once/';
    await page.click('text=share');
    await page.click('[aria-checked="false"]');
    await page.waitForSelector(linkSelector);

    sharedNotebookLink = await page.innerText(linkSelector);
    expect(sharedNotebookLink.length).toBeGreaterThan(0);
    const newContext = await browser.newContext();
    sharedNotebookPage = await newContext.newPage();

    await withNewUser(newContext);

    await sharedNotebookPage.goto(sharedNotebookLink);
    await waitForEditorToLoad(sharedNotebookPage);

    await eyes.open(
      sharedNotebookPage,
      'Decipad',
      'Shared Everything, everywhere, all at once'
    );
    await eyes.check('Full Shared Notebook', Target.window().fully());
    await eyes.close(false);

    expect(true).toBeTruthy();
  });
});
