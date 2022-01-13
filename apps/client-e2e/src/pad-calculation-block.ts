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

    const blocks = await getCalculationBlocks();
    expect(blocks).toHaveLength(1);
    const block = blocks[0];
    expect(block).toMatchObject({
      lines: [
        {
          code: 'A = { B = [1,2,3]}',
        },
      ],
    });
    expect(block.result).toMatchObject([
      'table',
      [
        [
          'thead',
          [
            [
              'tr',
              [
                [
                  'th',
                  [
                    [
                      'div',
                      [
                        ['svg', [['title', [['text', 'Number']]]]],
                        ['text', 'B'],
                      ],
                    ],
                  ],
                ],
              ],
            ],
          ],
        ],
        [
          'tbody',
          [
            ['tr', [['td', [['text', '1']]]]],
            ['tr', [['td', [['text', '2']]]]],
            ['tr', [['td', [['text', '3']]]]],
          ],
        ],
      ],
    ]);
  });

  it('Get `A.B` from the table', async () => {
    await keyPress('ArrowDown');
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A.B');

    const blocks = await getCalculationBlocks();
    expect(blocks).toMatchObject([
      {
        lines: [
          {
            code: 'A = { B = [1,2,3]}',
          },
        ],
      },
      {
        lines: [
          {
            code: 'A.B',
          },
        ],
      },
    ]);

    const secondResult = blocks[1].result;
    expect(secondResult).toMatchObject([
      'table',
      [
        [
          'tbody',
          [
            [
              'tr',
              [
                ['td', [['text', '1']]],
                ['td', [['text', '1']]],
              ],
            ],
            [
              'tr',
              [
                ['td', [['text', '2']]],
                ['td', [['text', '2']]],
              ],
            ],
            [
              'tr',
              [
                ['td', [['text', '3']]],
                ['td', [['text', '3']]],
              ],
            ],
          ],
        ],
      ],
    ]);
  });

  it('Get an error from getting column that doesnt exist `A.C`', async () => {
    await keyPress('ArrowDown');
    await keyPress('Enter');
    await keyPress('ArrowUp');
    await createCalculationBlock('A.C');

    const blocks = await getCalculationBlocks();
    expect(blocks).toMatchObject([
      {
        lines: [
          {
            code: 'A = { B = [1,2,3]}',
          },
        ],
      },
      {
        lines: [
          {
            code: 'A.B',
          },
        ],
      },
      {
        lines: [
          {
            code: 'A.C',
          },
        ],
        result: null,
      },
    ]);
  });
});
