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
import { createInputBelow } from './page-utils/Block';
import { focusOnBody, setUp, waitForEditorToLoad } from './page-utils/Pad';

jest.setTimeout(120_000);

// eslint-disable-next-line jest/no-disabled-tests
describe('pad calculation block', () => {
  let runner = new VisualGridRunner({
    testConcurrency: 5,
  });
  let eyes = new Eyes(runner);

  beforeAll(() => setUp());
  beforeAll(() => waitForEditorToLoad());

  beforeEach(async () => {
    runner = new VisualGridRunner({
      testConcurrency: 1,
    });
    eyes = new Eyes(runner);
    const configuration = new Configuration();
    configuration.setBatch(new BatchInfo('Magic Numbers'));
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

  it('starts empty', async () => {
    expect((await page.textContent('[contenteditable] h1'))!.trim()).toBe('');
    expect((await page.textContent('[contenteditable] p'))!.trim()).toBe('');
  });

  it('can create an input', async () => {
    await focusOnBody();
    await createInputBelow('Foo', 1337);
    expect((await page.textContent('text=1337'))!.trim()).toBe('1337');
  });

  it('can retrieve the value of an interactive input', async () => {
    await focusOnBody();
    await page.keyboard.type('That foo is %Foo% .');
    await eyes.open(page, 'Decipad', 'Notebook - Magic Number');
    await eyes.check(
      'Magic Number and Input in Notebook',
      Target.window().fully()
    );
    await eyes.close(false);
    expect((await page.textContent('text=1,337'))!.trim()).toBe('1,337');
  });
});
