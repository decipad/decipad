import { focusOnBody, setUp, waitForEditorToLoad } from './page-utils/Pad';

describe('pad tooltip', () => {
  beforeAll(() => setUp());
  beforeAll(() => waitForEditorToLoad());

  it('cant style inline code', async () => {
    await focusOnBody();
    await page.keyboard.type('This is a sentence `whatislove` yay.');
    expect(await page.textContent('[contenteditable] p')).toBe(
      'This is a sentence whatislove yay.'
    );
    expect(await page.textContent('code > span')).toBe('whatislove');
  });

  it('can use the toolbar to make inline code', async () => {
    await page.dblclick('text=sentence');
    await page.click('button:has-text("Code")');
    expect(await page.textContent('text=sentence')).toBe('sentence');
    const sentenceText = await page.locator('text=sentence').first();
    const codeFontFamily = await sentenceText.evaluate((span) => {
      return getComputedStyle(span).fontFamily;
    });
    expect(codeFontFamily).toContain('monospace');
  });

  it('doesnt allow you to make inline code bold', async () => {
    await page.dblclick('text=whatislove');
    await page.keyboard.press('Control+b');
    await page.keyboard.press('Meta+b');

    //
    // there shouldn't be a double span
    // this means there's at least another mark
    //
    expect(await page.textContent('code > span > span')).toBe('');
  });
});
