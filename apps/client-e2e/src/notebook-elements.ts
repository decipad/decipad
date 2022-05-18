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
import waitForExpect from 'wait-for-expect';
import { setUp, waitForEditorToLoad } from './page-utils/Pad';

waitForExpect.defaults.interval = 1000;

jest.setTimeout(120_000);

describe('Notebook Elements', () => {
  let runner: VisualGridRunner;
  let eyes: Eyes;

  beforeAll(() => setUp());

  beforeAll(async () => {
    runner = new VisualGridRunner({
      testConcurrency: 5,
    });
    eyes = new Eyes(runner);
    const configuration = new Configuration();
    configuration.setBatch(new BatchInfo('Notebook Elements'));
    configuration.addBrowser(1024, 768, BrowserType.CHROME);
    configuration.addBrowser(800, 600, BrowserType.SAFARI);
    configuration.addDeviceEmulation(
      DeviceName.Pixel_2,
      ScreenOrientation.PORTRAIT
    );
    eyes.setConfiguration(configuration);
  });

  afterAll(async () => {
    await eyes.abort();
    const results = await runner.getAllTestResults(false);
    expect(
      results.getAllResults().every((t) => t.getTestResults().isPassed)
    ).toBe(true);
  });

  test('takes a screenshot of an empty notebook', async () => {
    await waitForEditorToLoad(page);

    await eyes.open(page, 'Notebook Elements', 'Empty Notebook');
    await eyes.check('Empty Notebook', Target.window().fully());
    await eyes.close(false);

    expect(true).toBeTruthy();
  });

  test('takes a screenshot of title', async () => {
    await page.keyboard.type('Notebook Title');

    await eyes.open(page, 'Notebook Title', 'Notebook Title');
    await eyes.check('Notebook Title', Target.window().fully());
    await eyes.close(false);

    expect(true).toBeTruthy();
  });

  test('takes a screenshot of a paragraph', async () => {
    await page.keyboard.press('Enter');
    await page.keyboard.type('This is the first paragraph');

    await eyes.open(page, 'Notebook Elements', 'Paragraph');
    await eyes.check('Paragraph', Target.window().fully());
    await eyes.close(false);

    expect(true).toBeTruthy();
  });

  test('takes a screenshot of a code block', async () => {
    await page.keyboard.press('Enter');
    await page.keyboard.type('```');
    await page.keyboard.type('const foo = bar;');
    await page.keyboard.press('Control+Enter');

    await eyes.open(page, 'Notebook Elements', 'Code Block');
    await eyes.check('Code Block', Target.window().fully());
    await eyes.close(false);

    expect(true).toBeTruthy();
  });
});
