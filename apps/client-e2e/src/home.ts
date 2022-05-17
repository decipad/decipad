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
import { setUp } from './page-utils/Home';
import { withNewUser } from './utils/with-new-user';

beforeAll(async () => {
  await setUp();
});

jest.setTimeout(120_000);

let runner = new VisualGridRunner({
  testConcurrency: 5,
});
let eyes = new Eyes(runner);

beforeEach(async () => {
  runner = new VisualGridRunner({
    testConcurrency: 1,
  });
  eyes = new Eyes(runner);
  const configuration = new Configuration();
  configuration.setBatch(new BatchInfo('Login Page'));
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

test('Should display welcome message', async () => {
  await eyes.open(page, 'Decipad', 'Login - Enter Email');
  await eyes.check('Login Window', Target.window().fully());
  await eyes.close(false);
  await waitForExpect(async () =>
    expect(await page.isVisible('text=/make/i')).toBe(true)
  );
});

test('should allow the user to type their email for login', async () => {
  await page.type('input', 'johndoe123@gmail.com');
  const inputValue = await page.inputValue('input');
  expect(inputValue).toBe('johndoe123@gmail.com');
});

test('should show confirmation email on login attempt', async () => {
  await page.fill('[placeholder~="email" i]', 'johndoe123@gmail.com');
  await page.click('text=/continue/i');
  await eyes.open(page, 'Decipad', 'Login - Email sent');
  await eyes.check('Check your email', Target.window().fully());
  await eyes.close(false);

  expect(await page.waitForSelector('text=/check.+email/i')).not.toBe(null);
});

test('should redirect to workspace if authenticated', async () => {
  await withNewUser();
  await page.goto('/');
  await waitForExpect(async () =>
    expect(await page.isVisible('text=/Workspace/i')).toBe(true)
  );
});
