import {
  focusOnBody,
  setUp,
  waitForEditorToLoad,
  keyPress,
} from './page-utils/Pad';
import {
  createCalculationBlock,
  getCalculationBlocks,
} from './page-utils/CalculationBlock';

describe('pad content', () => {
  beforeAll(setUp);

  beforeEach(waitForEditorToLoad);

  // TODO: uncomment this if we get some flakyness in these tests,
  // specifically if we get detached errors.
  // beforeEach(async () => await page.waitForTimeout(250));
  it('starts with an empty title and an empty body', async () => {
    expect((await page.textContent('[contenteditable] h1'))!.trim()).toBe('');
    expect((await page.textContent('[contenteditable] p'))!.trim()).toBe('');
  });

  it('can create a table using a calculation block', async () => {
    await focusOnBody();
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A = { B = [1,2,3');

    expect(await getCalculationBlocks()).toMatchObject([
      {
        lines: [
          {
            code: 'A = { B = [1,2,3]}',
          },
        ],
        result: 'NumberB123',
      },
    ]);
  });

  it('Get `A.B` from the table', async () => {
    await keyPress('ArrowDown');
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A.B');

    expect(await getCalculationBlocks()).toMatchObject([
      {
        lines: [
          {
            code: 'A = { B = [1,2,3]}',
          },
        ],
        result: 'NumberB123',
      },
      {
        lines: [
          {
            code: 'A.B',
          },
        ],
        result: '112233',
      },
    ]);
  });

  it('Get an error from getting column that doesnt exist `A.C`', async () => {
    await keyPress('ArrowDown');
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A.C');

    expect(await getCalculationBlocks()).toMatchObject([
      {
        lines: [
          {
            code: 'A = { B = [1,2,3]}',
          },
        ],
        result: 'NumberB123',
      },
      {
        lines: [
          {
            code: 'A.B',
          },
        ],
        result: '112233',
      },
      {
        lines: [
          {
            code: 'A.C',
          },
        ],
        result: '',
      },
    ]);
  });
});
