/* eslint-disable jest/expect-expect */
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
import type { Page } from 'playwright';
import waitForExpect from 'wait-for-expect';
import { setUp, waitForEditorToLoad } from './page-utils/Pad';
import { withNewUser } from './utils';

waitForExpect.defaults.interval = 1000;
let link: string;

jest.setTimeout(120_000);

describe('Share pad', () => {
  let runner: VisualGridRunner;
  let eyes: Eyes;

  beforeAll(() => setUp());

  beforeAll(async () => {
    runner = new VisualGridRunner({
      testConcurrency: 5,
    });
    eyes = new Eyes(runner);
    const configuration = new Configuration();
    configuration.setBatch(new BatchInfo('Notebook Sharing'));
    configuration.addBrowser(1024, 768, BrowserType.CHROME);
    configuration.addBrowser(800, 600, BrowserType.SAFARI);
    configuration.addDeviceEmulation(
      DeviceName.Pixel_2,
      ScreenOrientation.PORTRAIT
    );
    eyes.setConfiguration(configuration);
    await page.keyboard.type('hello world');
    await page.keyboard.press('Enter');
    await page.keyboard.type('this is the first paragraph');
    await page.keyboard.press('Enter');
    await page.keyboard.type('this is the second paragraph');
    await page.keyboard.press('Enter');
    await page.keyboard.type('this is the third paragraph');

    expect(await page.$$('[contenteditable] p')).toHaveLength(4);
  }, 60000);

  afterAll(async () => {
    await eyes.abort();
    const results = await runner.getAllTestResults(false);
    expect(
      results.getAllResults().every((t) => t.getTestResults().isPassed)
    ).toBe(true);
  });

  test('screenshots the slash commands', async () => {
    await page.keyboard.press('Enter');
    await page.keyboard.type('/');

    await eyes.open(page, 'Decipad', 'Slash Commands');
    await eyes.check('Slash Commands', Target.window().fully());
    await eyes.close(false);
    const linkSelector = 'text=Calculations';
    const calculations = await page.$(linkSelector);
    expect(calculations).toBeTruthy();

    await page.keyboard.press('Backspace');
  });

  test('click share button and extract text', async () => {
    const linkSelector = 'text=//n/hello-world/';
    await page.click('text=share');
    await eyes.open(page, 'Decipad', 'Notebook Share Popover');
    await eyes.check('Notebook Share Popover', Target.window().fully());
    await eyes.close(false);
    await page.click('[aria-checked="false"]');
    await page.waitForSelector(linkSelector);

    link = await page.innerText(linkSelector);
    expect(link.length).toBeGreaterThan(0);
  }, 60000);

  let otherUserPage: Page;
  test('another user can join on the given link', async () => {
    const newContext = await browser.newContext();
    otherUserPage = await newContext.newPage();

    // Meet Bob, a new user. Bob, go do your thing.
    await withNewUser(newContext);

    await otherUserPage.goto(link);
    await waitForEditorToLoad(otherUserPage);

    await eyes.open(otherUserPage, 'Decipad', 'Shared Notebook');
    await eyes.check('Shared Notebook', Target.window().fully());
    await eyes.close(false);

    await otherUserPage.waitForSelector('text=hello world');
    expect(await otherUserPage.$$('[contenteditable] p')).toHaveLength(5);
  });

  test('the other user can duplicate', async () => {
    await otherUserPage.click('text=Duplicate notebook');
    await otherUserPage.click('text=Copy of hello world');

    await waitForEditorToLoad(otherUserPage);
    await otherUserPage.waitForSelector('text=hello world');

    await eyes.open(otherUserPage, 'Decipad', 'Duplicated Notebook');
    await eyes.check('Duplicated Notebook', Target.window().fully());
    await eyes.close(false);

    expect(await otherUserPage.$$('[contenteditable] p')).toHaveLength(5);
  }, 60000);
});
