import { getDefined } from '@decipad/utils';
import { Computer } from './computer';
import { getIdentifiedBlocks } from './testUtils';
import { getExprRef, materializeResult } from '.';

describe('abstract refs', () => {
  it('column name equal to global name works', async () => {
    const computer = new Computer();
    const p1 = getIdentifiedBlocks(
      'A1 = 2',
      'T1 = {}',
      'T1.A1 = [1, 2, 3]',
      'T1.B1 = A1 + 10'
    );
    const results = getDefined(await computer.computeRequest({ program: p1 }));
    const columnResult = results.blockResults['block-3']?.result;
    expect(columnResult && (await materializeResult(columnResult)))
      .toMatchInlineSnapshot(`
      Object {
        "type": Object {
          "cellType": Object {
            "kind": "number",
            "unit": null,
          },
          "indexedBy": "T1",
          "kind": "column",
        },
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 11n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 12n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 13n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('column name equal to global name works (exprRefs)', async () => {
    const computer = new Computer();
    const p1 = getIdentifiedBlocks(
      'A1 = 2',
      'T1 = {}',
      'T1.A1 = [1, 2, 3]',
      `T1.B1 = ${getExprRef('block-2')} + ${getExprRef('block-0')}`
    );
    const results = getDefined(await computer.computeRequest({ program: p1 }));
    const columnResult = results.blockResults['block-3']?.result;
    expect(columnResult && (await materializeResult(columnResult)))
      .toMatchInlineSnapshot(`
      Object {
        "type": Object {
          "cellType": Object {
            "kind": "number",
            "unit": null,
          },
          "indexedBy": "T1",
          "kind": "column",
        },
        "value": Array [
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 13n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 14n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 15n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it.todo('variable name equal to constant works');
  it.todo('column name equal to constant works');
  it.todo('column name with spaces works');
});
