import {
  focusOnBody,
  getPadContent,
  setUp,
  calculationBlock,
  waitForEditorToLoad,
} from './page-utils/Pad';

describe('pad copy paste', () => {
  beforeAll(setUp);

  beforeEach(waitForEditorToLoad);

  // TODO: uncomment this if we get some flakyness in these tests,
  // specifically if we get detached errors.
  // beforeEach(async () => await page.waitForTimeout(250));

  it('creates a calculation block', async () => {
    await focusOnBody();
    // removed trainling `]` cause of our autocomplete.
    // so annoying
    await calculationBlock('A = [1 through 10');
    await calculationBlock('B = [1 through 10');
    await calculationBlock('A * B');
    await page.pause();

    expect(await getPadContent()).toMatchObject([
      { type: 'h1', text: '' },
      { type: 'p', text: '' },
      { type: 'pre', text: 'A = [1 through 10]\n1 → 10' },
      { text: 'A = [1 through 10]', type: 'div' },
      { type: 'p', text: '' },
      { type: 'pre', text: 'B = [1 through 10]\n1 → 10' },
      { text: 'B = [1 through 10]', type: 'div' },
      { type: 'p', text: '' },
      { type: 'pre', text: 'A * B' },
      {
        text: 'This operation requires a number and a range was entered',
        type: 'div',
      },
      { type: 'p', text: '' },
    ]);
  });
});
