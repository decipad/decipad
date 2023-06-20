import { getDefined } from '@decipad/utils';
import { Computer } from './computer';
import { getIdentifiedBlocks } from './testUtils';
import { getExprRef, materializeResult } from '.';

describe('abstract refs', () => {
  it.only('column name equal to global name works', async () => {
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
      'A1 = 123',
      'T1 = {}',
      'T1.A1 = [1, 2, 3]',
      `T1.B1 = ${getExprRef('block-2')} + ${getExprRef('block-0')}`
    );
    const results = getDefined(await computer.computeRequest({ program: p1 }));
    const columnResult1 = results.blockResults['block-3']?.result;
    expect(columnResult1 && (await materializeResult(columnResult1)))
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
            "n": 124n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 125n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 126n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('expression ref to column assign works', async () => {
    const computer = new Computer();
    const p1 = getIdentifiedBlocks(
      'T1 = {}',
      'T1.A1 = [1, 2, 3]',
      `C2 = ${getExprRef('block-1')} + 10`
    );
    const results = getDefined(await computer.computeRequest({ program: p1 }));
    const columnResult1 = results.blockResults['block-2']?.result;
    expect(columnResult1 && (await materializeResult(columnResult1)))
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
            "n": 124n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 125n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 126n,
            "s": 1n,
          },
        ],
      }
    `);
  });

  it('expression ref to block with expression works', async () => {
    const computer = new Computer();
    const p1 = getIdentifiedBlocks('123', `${getExprRef('block-0')} + 10`);
    const results = getDefined(await computer.computeRequest({ program: p1 }));
    const columnResult1 = results.blockResults['block-1']?.result;
    expect(columnResult1 && (await materializeResult(columnResult1)))
      .toMatchInlineSnapshot(`
      Object {
        "type": Object {
          "kind": "number",
          "unit: null,
        },
        "value": DeciNumber {
          "d": 1n,
          "infinite": false,
          "n": 133n,
          "s": 1n,
        },
      }
    `);

    const columnResult2 = results.blockResults['block-4']?.result;
    expect(columnResult2 && (await materializeResult(columnResult2)))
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
            "n": 134n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 135n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 136n,
            "s": 1n,
          },
        ],
      }
    `);

    const columnResult3 = results.blockResults['block-5']?.result;
    expect(columnResult3 && (await materializeResult(columnResult3)))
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
            "n": 134n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 135n,
            "s": 1n,
          },
          DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 136n,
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
