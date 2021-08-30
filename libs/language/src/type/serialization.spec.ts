import { buildType as t, AST } from '..';
import { InferError } from './InferError';
import {
  deserializeType,
  SerializedType,
  serializeType,
} from './serialization';

const meter: AST.Unit = { unit: 'meter' } as unknown as AST.Unit;
const errorCause = InferError.expectedButGot('A', 'B');

it('can stringify a type', () => {
  expect(serializeType(t.number())).toMatchInlineSnapshot(`
    Object {
      "kind": "scalar",
      "type": "number",
      "unit": null,
    }
  `);
  expect(serializeType(t.number([meter]))).toMatchInlineSnapshot(`
    Object {
      "kind": "scalar",
      "type": "number",
      "unit": Array [
        Object {
          "unit": "meter",
        },
      ],
    }
  `);
  expect(serializeType(t.timeQuantity(['month', 'year', 'day'])))
    .toMatchInlineSnapshot(`
      Object {
        "kind": "time-quantity",
        "timeUnits": Array [
          "month",
          "year",
          "day",
        ],
      }
    `);
  expect(serializeType(t.column(t.number(), 2))).toMatchInlineSnapshot(`
    Object {
      "cellType": Object {
        "kind": "scalar",
        "type": "number",
        "unit": null,
      },
      "columnSize": 2,
      "kind": "column",
    }
  `);
  expect(
    serializeType(
      t.tuple([t.number(), t.column(t.number(), 10)], ['hi', 'bye'])
    )
  ).toMatchInlineSnapshot(`
    Object {
      "kind": "tuple",
      "tupleNames": Array [
        "hi",
        "bye",
      ],
      "tupleTypes": Array [
        Object {
          "kind": "scalar",
          "type": "number",
          "unit": null,
        },
        Object {
          "cellType": Object {
            "kind": "scalar",
            "type": "number",
            "unit": null,
          },
          "columnSize": 10,
          "kind": "column",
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
  "errorCause": ErrSpec:expectedButGot(["A","B"]),
  "kind": "type-error",
}
`);
});

it('can parse a type', () => {
  const unitlessNumber: SerializedType = {
    kind: 'scalar',
    type: 'number',
    unit: null,
  };

  expect(
    deserializeType({
      kind: 'date',
      date: 'month',
    })
  ).toMatchObject({
    date: 'month',
  });

  expect(deserializeType(unitlessNumber)).toMatchObject({
    type: 'number',
    unit: null,
  });

  expect(
    deserializeType({
      kind: 'scalar',
      type: 'number',
      unit: [meter],
    })
  ).toMatchObject({
    type: 'number',
    unit: [meter],
  });

  expect(
    deserializeType({
      kind: 'range',
      rangeOf: unitlessNumber,
    })
  ).toMatchObject({
    rangeOf: {
      type: 'number',
    },
  });

  expect(
    deserializeType({
      kind: 'column',
      cellType: unitlessNumber,
      columnSize: 123,
    })
  ).toMatchObject({
    cellType: { type: 'number' },
    columnSize: 123,
  });

  expect(
    deserializeType({
      kind: 'tuple',
      tupleTypes: [unitlessNumber, unitlessNumber],
      tupleNames: ['Hi', 'Hi2'],
    })
  ).toMatchObject({
    tupleTypes: [{ type: 'number' }, { type: 'number' }],
    tupleNames: ['Hi', 'Hi2'],
  });

  expect(
    deserializeType({
      kind: 'time-quantity',
      timeUnits: ['day', 'year'],
    })
  ).toMatchObject({
    timeUnits: ['day', 'year'],
  });

  expect(
    deserializeType({
      kind: 'imported-data',
      dataUrl: 'http://ex.com/1',
    })
  ).toMatchObject({ dataUrl: 'http://ex.com/1' });

  expect(deserializeType({ kind: 'function' })).toMatchObject({
    functionness: true,
  });

  expect(
    deserializeType({ kind: 'type-error', errorCause: errorCause.spec })
  ).toMatchObject({
    errorCause,
  });
});
