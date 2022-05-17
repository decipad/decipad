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
import {
  focusOnBody,
  keyPress,
  setUp,
  waitForEditorToLoad,
} from './page-utils/Pad';

jest.setTimeout(120_000);

describe('pad content', () => {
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
    configuration.setBatch(new BatchInfo('Toolbar'));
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

  it('allows changing the first paragraph on the body', async () => {
    await focusOnBody();
    await page.keyboard.type('this is the content for the first paragraph');
    expect(await page.textContent('[contenteditable] p')).toBe(
      'this is the content for the first paragraph'
    );
  });

  it('can make bold using the toolbar', async () => {
    const p = await page.locator(
      'text=this is the content for the first paragraph'
    );
    await p.selectText();

    await eyes.open(page, 'Decipad', 'Notebook - Toolbar');
    await eyes.check('Toolbar in Notebook', Target.window().fully());
    await eyes.close(false);

    await page.click('button:has-text("code")');
    expect(await page.$$('code')).toHaveLength(1);
    await page.click('button:has-text("code")');
    await p.selectText();
    await keyPress('ArrowRight');
    expect(await page.$$('code')).toHaveLength(0);
  });

  it('allows to create a new paragraph', async () => {
    await keyPress('Enter');
    expect(await page.$$('[contenteditable] p')).toHaveLength(2);
  });
  it('allows to type in the second paragraph', async () => {
    await page.keyboard.type('this is the content for the second paragraph');
    const [, p2] = await page.$$('[contenteditable] p');
    expect(await p2.textContent()).toBe(
      'this is the content for the second paragraph'
    );
  });

  it('allows to create even another new paragraph', async () => {
    await keyPress('Enter');
    expect(await page.$$('[contenteditable] p')).toHaveLength(3);
  });
  it('allows to type in the third paragraph', async () => {
    await page.keyboard.type('this is the content for the third paragraph');
    const [, , p3] = await page.$$('[contenteditable] p');
    expect(await p3.textContent()).toBe(
      'this is the content for the third paragraph'
    );
  });

  it('allows to go back to the previous paragraph and remove some text', async () => {
    const [, p2] = await page.$$('[contenteditable] p');

    // navigate to the element with flake redundancy
    await keyPress('ArrowUp');
    p2.focus();
    // navigate to the end with flake redundancy
    await keyPress('End');
    await keyPress('End');

    for (let i = 0; i < ' paragraph'.length; i += 1) {
      await keyPress('Backspace');
    }
    expect(await p2.textContent()).toBe('this is the content for the second');
  });

  it('allows appending some text to an existing paragraph', async () => {
    await page.keyboard.type(' para-graph');
    const [, p2] = await page.$$('[contenteditable] p');
    expect(await p2.textContent()).toBe(
      'this is the content for the second para-graph'
    );
  });

  it('can split a paragraph in two', async () => {
    for (let i = 0; i < 'second para-graph'.length; i += 1) {
      await keyPress('ArrowLeft');
    }
    await keyPress('Enter');
    expect(await page.$$('[contenteditable] p')).toHaveLength(4);

    const [, p2, p3] = await page.$$('[contenteditable] p');
    expect(await p2.textContent()).toBe('this is the content for the ');
    expect(await p3.textContent()).toBe('second para-graph');
  });
});
