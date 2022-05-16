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
import { initialWorkspace } from '@decipad/initial-workspace';
import waitForExpect from 'wait-for-expect';
import { getPadList, setUp } from './page-utils/Workspace';

const byName = (a: { name: string }, b: { name: string }): number => {
  return a.name.localeCompare(b.name);
};

jest.setTimeout(120_000);

describe('Default workspace', () => {
  // damn linter shut up
  let runner = new VisualGridRunner({
    testConcurrency: 5,
  });
  let eyes = new Eyes(runner);

  beforeEach(setUp);

  beforeEach(async () => {
    runner = new VisualGridRunner({
      testConcurrency: 1,
    });
    eyes = new Eyes(runner);
    const configuration = new Configuration();
    configuration.setBatch(new BatchInfo('Workspace - Initial'));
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

  test('should display the initial notebooks', async () => {
    await waitForExpect(async () => {
      const pads = await (await getPadList()).sort(byName);
      await eyes.open(page, 'Decipad', 'Workspace - Display Initial Notebooks');
      await eyes.check('Initial Workpace Window', Target.window().fully());
      await eyes.close(false);
      expect(pads).toMatchObject(
        initialWorkspace.notebooks
          .map((notebook) => ({
            name: notebook.title,
          }))
          .sort(byName)
      );
    });
  });
});
