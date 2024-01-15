// eslint-disable-next-line no-restricted-imports
import { runCode } from '.';

// https://observablehq.com/d/0c4bca59558d2985
describe('logic', () => {
  it('can use force harmlessly', async () => {
    expect(
      await runCode(
        `
          force V1 <= V2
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
          "logicness": true,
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
          "symbol": null,
          "type": null,
          "unit": null,
          Symbol(immer-draftable): true,
        },
        "value": Object {
          "type": "goal",
          "value": [Function],
        },
      }
    `);
  });
});
