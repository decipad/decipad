import { buildType as t, Unit, units } from '..';
import { InferError } from './InferError';
import {
  deserializeType,
  SerializedType,
  serializeType,
} from './serialization';

const meter: Unit = { unit: 'meter', exp: 1n } as unknown as Unit;
const errorCause = InferError.expectedButGot('A', 'B');

it('can stringify a type', () => {
  expect(serializeType(t.number())).toMatchInlineSnapshot(`
    Object {
      "kind": "number",
      "unit": null,
    }
  `);
  expect(serializeType(t.number([meter]))).toMatchInlineSnapshot(`
    Object {
      "kind": "number",
      "unit": Object {
        "args": Array [
          Object {
            "exp": 1n,
            "unit": "meter",
          },
        ],
        "type": "units",
      },
    }
  `);
  expect(serializeType(t.scalar('string'))).toMatchInlineSnapshot(`
    Object {
      "kind": "string",
    }
  `);
  expect(serializeType(t.timeQuantity(['month', 'day'])))
    .toMatchInlineSnapshot(`
      Object {
        "kind": "time-quantity",
        "timeUnits": Array [
          "month",
          "day",
        ],
      }
    `);
  expect(serializeType(t.range(t.number()))).toMatchInlineSnapshot(`
    Object {
      "kind": "range",
      "rangeOf": Object {
        "kind": "number",
        "unit": null,
      },
    }
  `);
  expect(serializeType(t.column(t.number(), 2, 'Index')))
    .toMatchInlineSnapshot(`
    Object {
      "cellType": Object {
        "kind": "number",
        "unit": null,
      },
      "columnSize": 2,
      "indexedBy": "Index",
      "kind": "column",
    }
  `);

  expect(
    serializeType(
      t.table({
        indexName: 'Idx',
        length: 123,
        columnTypes: [t.number()],
        columnNames: ['hi'],
      })
    )
  ).toMatchInlineSnapshot(`
    Object {
      "columnNames": Array [
        "hi",
      ],
      "columnTypes": Array [
        Object {
          "kind": "number",
          "unit": null,
        },
      ],
      "indexName": "Idx",
      "kind": "table",
      "tableLength": 123,
    }
  `);
  expect(serializeType(t.row([t.number(), t.string()], ['Num', 'S'])))
    .toMatchInlineSnapshot(`
      Object {
        "kind": "row",
        "rowCellNames": Array [
          "Num",
          "S",
        ],
        "rowCellTypes": Array [
          Object {
            "kind": "number",
            "unit": null,
          },
          Object {
            "kind": "string",
          },
        ],
      }
    `);
  expect(serializeType(t.date('month'))).toMatchInlineSnapshot(`
    Object {
      "date": "month",
      "kind": "date",
    }
  `);
  expect(serializeType(t.functionPlaceholder())).toMatchInlineSnapshot(`
    Object {
      "kind": "function",
    }
  `);
  expect(serializeType(t.impossible(errorCause))).toMatchInlineSnapshot(`
    Object {
      "errorCause": ErrSpec:expected-but-got("expectedButGot" => ["A","B"]),
      "kind": "type-error",
    }
  `);
});

it('can parse a type', () => {
  const unitlessNumber: SerializedType = {
    kind: 'number',
    unit: null,
  };
  const testDeserialize = (x: SerializedType) => deserializeType(x).toString();

  expect(
    testDeserialize({ kind: 'date', date: 'month' })
  ).toMatchInlineSnapshot(`"month"`);

  expect(testDeserialize(unitlessNumber)).toMatchInlineSnapshot(`"<number>"`);

  expect(
    testDeserialize({
      kind: 'number',
      unit: units(meter),
    })
  ).toMatchInlineSnapshot(`"meters"`);

  expect(testDeserialize({ kind: 'string' })).toMatchInlineSnapshot(
    `"<string>"`
  );

  expect(testDeserialize({ kind: 'boolean' })).toMatchInlineSnapshot(
    `"<boolean>"`
  );

  expect(
    testDeserialize({
      kind: 'range',
      rangeOf: unitlessNumber,
    })
  ).toMatchInlineSnapshot(`"range of <number>"`);

  expect(
    testDeserialize({
      kind: 'column',
      indexedBy: null,
      cellType: unitlessNumber,
      columnSize: 123,
    })
  ).toMatchInlineSnapshot(`"<number> x 123"`);

  expect(
    testDeserialize({
      kind: 'row',
      rowCellTypes: [unitlessNumber, unitlessNumber],
      rowCellNames: ['Hi', 'Hi2'],
    })
  ).toMatchInlineSnapshot(`"row [ Hi = <number>, Hi2 = <number> ]"`);

  expect(
    testDeserialize({
      kind: 'table',
      indexName: null,
      tableLength: 123,
      columnTypes: [unitlessNumber, unitlessNumber],
      columnNames: ['Hi', 'Hi2'],
    })
  ).toMatchInlineSnapshot(`"table (123) { Hi = <number>, Hi2 = <number> }"`);

  expect(
    deserializeType({
      kind: 'time-quantity',
      timeUnits: ['day', 'year'],
    })
  ).toMatchInlineSnapshot(`
    Type {
      "atParentIndex": null,
      "cellType": null,
      "columnNames": null,
      "columnSize": null,
      "columnTypes": null,
      "date": null,
      "errorCause": null,
      "functionness": false,
      "indexName": null,
      "indexedBy": null,
      "node": null,
      "rangeOf": null,
      "rowCellNames": null,
      "rowCellTypes": null,
      "tableLength": null,
      "type": "time-quantity",
      "unit": Object {
        "args": Array [
          Object {
            "exp": 1n,
            "known": true,
            "multiplier": Fraction(1),
            "unit": "day",
          },
          Object {
            "exp": 1n,
            "known": true,
            "multiplier": Fraction(1),
            "unit": "year",
          },
        ],
        "type": "units",
      },
      Symbol(immer-draftable): true,
    }
  `);

  expect(deserializeType({ kind: 'function' })).toMatchObject({
    functionness: true,
  });

  expect(
    deserializeType({ kind: 'type-error', errorCause: errorCause.spec })
  ).toMatchObject({ errorCause });
});
