import {
  focusOnBody,
  getPadContent,
  setUp,
  waitForEditorToLoad,
  keyPress,
  createCalculationBlock,
  emptyPad,
} from './page-utils/Pad';

describe('pad content', () => {
  beforeAll(setUp);

  beforeEach(waitForEditorToLoad);

  // TODO: uncomment this if we get some flakyness in these tests,
  // specifically if we get detached errors.
  // beforeEach(async () => await page.waitForTimeout(250));
  it('starts with an empty title and an empty body', async () => {
    expect(await getPadContent()).toMatchObject(emptyPad);
  });

  it('can create a table using a calculation block', async () => {
    await focusOnBody();
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A = { B = [1,2,3');

    expect(await getPadContent()).toMatchObject([
      { type: 'h1', text: '' },
      { type: 'pre', text: 'A = { B = [1,2,3]}' },
      { type: 'div', text: 'A = { B = [1,2,3]}' },
      { type: 'p', text: '' },
    ]);
  });

  it('Get `A.B` from the table', async () => {
    await keyPress('ArrowDown');
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A.B');

    expect(await getPadContent()).toMatchObject([
      { type: 'h1', text: '' },
      { type: 'pre', text: 'A = { B = [1,2,3]}\nTable' },
      { type: 'div', text: 'A = { B = [1,2,3]}\nTable' },
      { type: 'pre', text: 'A.B' },
      { type: 'div', text: 'A.B' },
      { type: 'p', text: '' },
    ]);
  });

  it('Get an error from getting column that doesnt exist `A.C`', async () => {
    await keyPress('ArrowDown');
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A.C');
    // errors from language are async
    await page.waitForTimeout(500);
    await page.pause();

    expect(await getPadContent()).toMatchObject([
      { type: 'h1', text: '' },
      { type: 'pre', text: 'A = { B = [1,2,3]}\nTable' },
      { type: 'div', text: 'A = { B = [1,2,3]}\nTable' },
      { type: 'pre', text: 'A.B\n1, 2, 3' },
      { type: 'div', text: 'A.B\n1, 2, 3' },
      { type: 'pre', text: 'A.C' },
      { type: 'div', text: 'A.C' },
      { type: 'p', text: '' },
    ]);
  });
});
