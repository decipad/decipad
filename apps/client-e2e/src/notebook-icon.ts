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
import { setUp } from './page-utils/Pad';

jest.setTimeout(120_000);

describe('Notebook Icon', () => {
  let runner = new VisualGridRunner({
    testConcurrency: 5,
  });
  let eyes = new Eyes(runner);

  beforeAll(() => setUp());

  beforeEach(async () => {
    runner = new VisualGridRunner({
      testConcurrency: 1,
    });
    eyes = new Eyes(runner);
    const configuration = new Configuration();
    configuration.setBatch(new BatchInfo('Color Picker'));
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

  it('renders the initial color and icon', async () => {
    const button = page.locator('button[aria-haspopup="dialog"]');
    expect(await button.locator('title').textContent()).toBe('Rocket');
    const initialColor = await button.evaluate((el) => {
      return getComputedStyle(el).backgroundColor;
    });

    expect(initialColor).toBe('rgb(236, 240, 246)');
  });

  it('changes the color of the icon', async () => {
    const button = page.locator('button[aria-haspopup="dialog"]');
    await button.click();

    const green = await page.waitForSelector('button[aria-label="Sulu"]');
    await green?.click();

    await eyes.open(page, 'Decipad', 'Notebook - Color Picker');
    await eyes.check('Color Picker in Notebook', Target.window().fully());
    await eyes.close(false);

    await page.waitForTimeout(200);

    const buttonColor = await page
      .locator('button[aria-haspopup="dialog"]')
      .evaluate((el) => getComputedStyle(el).backgroundColor);

    expect(buttonColor).toBe('rgb(193, 250, 107)');

    await button.click();
  });

  it('changes the icon', async () => {
    const button = page.locator('button[aria-haspopup="dialog"]');
    await button.click();

    const moon = await page.waitForSelector('button[aria-label="Moon"]');
    await moon.click();

    expect(
      await page.locator('button[aria-haspopup="dialog"] title').textContent()
    ).toBe('Moon');
  });
});
