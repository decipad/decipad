import { IdentifiedResult } from '@decipad/remote-computer';
import { runCode, serializeResult } from '@decipad/language';
import { exportProgram } from './export';

describe('Export computer results', () => {
  it('returns empty on no results', async () => {
    expect(
      await exportProgram({
        blockResults: {},
        indexLabels: new Map(),
      })
    ).toMatchInlineSnapshot(`[]`);
  });
  it('returns simple number result', async () => {
    const statement = await runCode('x = 1 + 1');
    const res: IdentifiedResult = {
      type: 'computer-result',
      id: '1',
      result: serializeResult(statement.type, statement.value),
      epoch: 1n,
    };

    expect(
      await exportProgram({
        blockResults: {
          '1': res,
        },
        indexLabels: new Map(),
      })
    ).toMatchInlineSnapshot(`
      [
        {
          "id": "1",
          "result": {
            "type": "number",
            "unit": null,
            "value": 2,
          },
          "varName": "no-varname-for-now",
        },
      ]
    `);
  });
  it('returns more complex numbers', async () => {
    const statements = [
      await runCode('b = { col1 = [1, 2, 3], col2 = [5 miles, 6, 10] }'),
      await runCode('x = 1 + 3 kilometers'),
      await runCode('y = 50 tonys per computer * 5 tonys per computer'),
      await runCode('z = 50 kilograms'),
      await runCode('a = 1 mile + 1 kilometer'),
    ];

    const results = statements.reduce(
      (prev, s, i) => ({
        ...prev,
        [i.toString()]: {
          type: 'computer-result' as const,
          id: i.toString(),
          result: serializeResult(s.type, s.value),
          epoch: 1n,
        },
      }),
      {} as Record<string, IdentifiedResult>
    );

    expect(statements[0]).toMatchInlineSnapshot(`
      {
        "type": Type {
          "anythingness": false,
          "atParentIndex": null,
          "cellType": null,
          "columnNames": [
            "col1",
            "col2",
          ],
          "columnTypes": [
            Type {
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
              "functionness": false,
              "indexName": null,
              "indexedBy": "b",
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
              "type": "number",
              "unit": null,
              Symbol(immer-draftable): true,
            },
            Type {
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
              "functionness": false,
              "indexName": null,
              "indexedBy": "b",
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
              "type": "number",
              "unit": [
                {
                  "baseQuantity": "length",
                  "baseSuperQuantity": "length",
                  "exp": DeciNumber {
                    "d": 1n,
                    "infinite": false,
                    "n": 1n,
                    "s": 1n,
                  },
                  "known": true,
                  "multiplier": DeciNumber {
                    "d": 1n,
                    "infinite": false,
                    "n": 1n,
                    "s": 1n,
                  },
                  "unit": "miles",
                },
              ],
              Symbol(immer-draftable): true,
            },
          ],
          "date": null,
          "delegatesIndexTo": "b",
          "errorCause": null,
          "functionArgCount": undefined,
          "functionName": undefined,
          "functionness": false,
          "indexName": "b",
          "indexedBy": null,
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
        "value": [
          [
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 1n,
              "s": 1n,
            },
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 2n,
              "s": 1n,
            },
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 3n,
              "s": 1n,
            },
          ],
          [
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 5n,
              "s": 1n,
            },
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 6n,
              "s": 1n,
            },
            DeciNumber {
              "d": 1n,
              "infinite": false,
              "n": 10n,
              "s": 1n,
            },
          ],
        ],
      }
    `);

    expect(
      await exportProgram({
        blockResults: results,
        indexLabels: new Map(),
      })
    ).toMatchInlineSnapshot(`
      [
        {
          "id": "1",
          "result": {
            "type": "number",
            "unit": "kilometers",
            "value": 3.001,
          },
          "varName": "no-varname-for-now",
        },
        {
          "id": "2",
          "result": {
            "type": "number",
            "unit": "tonys²·computer⁻²",
            "value": 250,
          },
          "varName": "no-varname-for-now",
        },
        {
          "id": "3",
          "result": {
            "type": "number",
            "unit": "kilograms",
            "value": 50,
          },
          "varName": "no-varname-for-now",
        },
        {
          "id": "4",
          "result": {
            "type": "number",
            "unit": "kilometers",
            "value": 2.609344,
          },
          "varName": "no-varname-for-now",
        },
      ]
    `);
  });
});
