// eslint-disable-next-line no-restricted-imports
import { runCode } from '.';

// https://observablehq.com/d/0c4bca59558d2985
describe('logic: force by itself', () => {
  it('can use force harmlessly', async () => {
    expect(
      await runCode(
        `
          force V1 <= V2
          `
      )
    ).toMatchObject({
      type: {
        logicness: true,
      },
      value: {
        type: 'goal',
      },
    });
  });

  it('can use force wrecklessly', async () => {
    await expect(
      runCode(
        `
          force 3
          `
      )
    ).rejects.toThrow('force: unexpected value');
  });
});

describe('logic: solve', () => {
  it('can solve unknown variable', async () => {
    expect(
      await runCode(
        `
          solve X
          `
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
              undefined,
            ],
          ],
        },
      }
    `);
  });

  it.only('can solve after force', async () => {
    expect(
      await runCode(
        `
          force X == 3
          solve X
          `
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
              undefined,
            ],
          ],
        },
      }
    `);
  });
});
