import { logic } from '@decipad/language-types';
import { N } from '@decipad/number';
import { runCode } from '.';

describe('logic: force by itself', () => {
  it('can use force harmlessly', async () => {
    expect(await runCode(`force V1 <= V2`)).toMatchObject({
      type: {
        logicness: true,
      },
      value: {
        type: 'goal',
      },
    });
  });

  it('can use force wrecklessly', async () => {
    await expect(runCode(`force 3`)).rejects.toThrow('force: unexpected value');
  });
});

describe('logic: solve', () => {
  it('can solve unknown variable', async () => {
    expect(await runCode(`solve X`)).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [[undefined]],
      },
    });
  });

  it('can solve after force equals', async () => {
    expect(
      await runCode(
        `force X == 3
        solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [[N(3)]],
      },
    });
  });

  it('can solve after force gt', async () => {
    expect(
      await runCode(
        `force X > 3
         solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          [
            {
              max: logic.inf,
              min: N(3),
              type: 'domain',
            },
          ],
        ],
      },
    });
  });

  it('can solve after several convergent forces', async () => {
    expect(
      await runCode(
        `force X > 3
         force X < 5
         solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          [
            {
              max: N(5),
              min: N(3),
              type: 'domain',
            },
          ],
        ],
      },
    });
  });

  it('can solve conjunction', async () => {
    expect(
      await runCode(
        `force X > 3 and X < 5
         solve X`
      )
    ).toMatchObject({
      type: {
        solution: true,
      },
      value: {
        type: 'solutions',
        value: [
          [
            {
              max: N(5),
              min: N(3),
              type: 'domain',
            },
          ],
        ],
      },
    });
  });

  it('can solve disjunction', async () => {
    expect(
      await runCode(
        `force X > 3 or X < 5
         solve X`
      )
    ).toMatchInlineSnapshot(`
      Object {
        "type": Type {
          "anythingness": false,
          "atParentIndex": null,
          "cellType": null,
          "columnNames": null,
          "columnTypes": null,
          "date": null,
          "delegatesIndexTo": undefined,
          "errorCause": null,
          "functionArgCount": undefined,
          "functionName": undefined,
          "functionScopeDepth": undefined,
          "functionness": false,
          "indexName": null,
          "indexedBy": null,
          "logicness": false,
          "node": null,
          "nothingness": false,
          "numberError": null,
          "numberFormat": null,
          "pending": false,
          "rangeOf": null,
          "rowCellNames": null,
          "rowCellTypes": null,
          "rowCount": undefined,
          "rowIndexName": null,
          "solution": true,
          "symbol": null,
          "type": null,
          "unit": null,
          Symbol(immer-draftable): true,
        },
        "value": Object {
          "type": "solutions",
          "value": Array [
            Array [
              Domain {
                "max": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 5n,
                  "s": 1n,
                },
                "min": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 3n,
                  "s": 1n,
                },
                "type": "domain",
              },
            ],
            Array [
              Domain {
                "max": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 5n,
                  "s": 1n,
                },
                "min": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 3n,
                  "s": 1n,
                },
                "type": "domain",
              },
            ],
          ],
        },
      }
    `);
  });
});
