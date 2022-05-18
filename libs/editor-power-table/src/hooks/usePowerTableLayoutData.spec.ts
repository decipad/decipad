import { Interpreter, SerializedType } from '@decipad/computer';
import { F } from '@decipad/editor-utils';
import { layoutPowerData } from './usePowerTableLayoutData';

describe('layoutPowerData', () => {
  it('lays out an empty table', () => {
    const columnValues: Interpreter.ResultTable = [];
    const columnTypes: SerializedType[] = [];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toMatchObject([]);
  });

  it('lays out empty a one-column one-cell table', () => {
    const columnValues: Interpreter.ResultTable = [[F(1)]];
    const columnTypes: SerializedType[] = [{ kind: 'number', unit: null }];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toMatchObject([
      {
        rest: [],
        rowSpan: 1,
        type: {
          kind: 'number',
          unit: null,
        },
        value: F(1),
      },
    ]);
  });

  it('lays out an un-groupable one-column multi-cell table', () => {
    const columnValues: Interpreter.ResultTable = [[F(1), F(2), F(3)]];
    const columnTypes: SerializedType[] = [{ kind: 'number', unit: null }];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toMatchObject([
      {
        value: F(1),
        rowSpan: 1,
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [],
      },
      {
        value: F(2),
        rowSpan: 1,
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [],
      },
      {
        value: F(3),
        rowSpan: 1,
        type: {
          kind: 'number',
          unit: null,
        },
        rest: [],
      },
    ]);
  });

  it('lays out a groupable one-column multi-cell table', () => {
    const columnValues: Interpreter.ResultTable = [[F(1), F(2), F(1)]];
    const columnTypes: SerializedType[] = [{ kind: 'number', unit: null }];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toMatchInlineSnapshot(`
      Array [
        Object {
          "rest": Array [],
          "rowSpan": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": Object {
            "d": 1n,
            "n": 1n,
            "s": 1n,
          },
        },
        Object {
          "rest": Array [],
          "rowSpan": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": Object {
            "d": 1n,
            "n": 1n,
            "s": 1n,
          },
        },
      ]
    `);
  });
});
