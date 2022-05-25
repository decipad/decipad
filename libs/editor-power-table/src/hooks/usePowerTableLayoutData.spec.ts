import { Interpreter, SerializedType } from '@decipad/computer';
import { F } from '@decipad/editor-utils';
import { layoutPowerData } from './usePowerTableLayoutData';

describe('layoutPowerData', () => {
  it('throws on mismatched values and types', () => {
    const columnValues: Interpreter.ResultTable = [[F(1)]];
    const columnTypes: SerializedType[] = [];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(() => layoutPowerData(table.value, table.type)).toThrow();
  });

  it('lays out an empty table', () => {
    const columnValues: Interpreter.ResultTable = [];
    const columnTypes: SerializedType[] = [];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toEqual({ layout: [] });
  });

  it('lays out empty a one-column one-cell table', () => {
    const columnValues: Interpreter.ResultTable = [[F(1)]];
    const columnTypes: SerializedType[] = [{ kind: 'number', unit: null }];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toEqual({
      layout: [
        {
          headerRowSpan: 1,
          smartRowRowSpan: 0,
          firstRow: 0,
          lastRow: 0,
          rest: [],
          restColumns: [],
          type: {
            kind: 'number',
            unit: null,
          },
          value: F(1),
        },
      ],
    });
  });

  it('lays out an un-groupable one-column multi-cell table', () => {
    const columnValues: Interpreter.ResultTable = [[F(1), F(2), F(3)]];
    const columnTypes: SerializedType[] = [{ kind: 'number', unit: null }];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toEqual({
      layout: [
        {
          headerRowSpan: 1,
          smartRowRowSpan: 0,
          firstRow: 0,
          lastRow: 0,
          value: F(1),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [],
          restColumns: [],
        },
        {
          headerRowSpan: 1,
          smartRowRowSpan: 0,
          firstRow: 1,
          lastRow: 1,
          value: F(2),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [],
          restColumns: [],
        },
        {
          headerRowSpan: 1,
          smartRowRowSpan: 0,
          firstRow: 2,
          lastRow: 2,
          value: F(3),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [],
          restColumns: [],
        },
      ],
    });
  });

  it('lays out a groupable one-column multi-cell table', () => {
    const columnValues: Interpreter.ResultTable = [[F(1), F(2), F(1)]];
    const columnTypes: SerializedType[] = [{ kind: 'number', unit: null }];

    const table = {
      value: columnValues,
      type: columnTypes,
    };
    expect(layoutPowerData(table.value, table.type)).toEqual({
      layout: [
        {
          headerRowSpan: 1,
          smartRowRowSpan: 0,
          firstRow: 0,
          lastRow: 0,
          type: {
            kind: 'number',
            unit: null,
          },
          value: F(1),
          rest: [],
          restColumns: [],
        },
        {
          headerRowSpan: 1,
          smartRowRowSpan: 0,
          firstRow: 1,
          lastRow: 1,
          value: F(2),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [],
          restColumns: [],
        },
      ],
    });
  });

  it('lays out a un-groupable two-column multi-cell table', () => {
    const columnValues: Interpreter.ResultTable = [
      [F(1), F(2), F(3)],
      [F(4), F(5), F(6)],
    ];
    const columnTypes: SerializedType[] = [
      { kind: 'number', unit: null },
      { kind: 'number', unit: null },
    ];

    const table = {
      value: columnValues,
      type: columnTypes,
    };

    expect(layoutPowerData(table.value, table.type)).toEqual({
      layout: [
        {
          headerRowSpan: 3,
          smartRowRowSpan: 1,
          firstRow: 0,
          lastRow: 2,
          value: F(1),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 1,
              smartRowRowSpan: 0,
              firstRow: 0,
              lastRow: 0,
              value: F(4),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [],
              restColumns: [],
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(4)],
            },
          ],
        },
        {
          headerRowSpan: 3,
          smartRowRowSpan: 1,
          firstRow: 3,
          lastRow: 5,
          value: F(2),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 1,
              smartRowRowSpan: 0,
              firstRow: 3,
              lastRow: 3,
              value: F(5),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [],
              restColumns: [],
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(5)],
            },
          ],
        },
        {
          headerRowSpan: 3,
          smartRowRowSpan: 1,
          firstRow: 6,
          lastRow: 8,
          value: F(3),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 1,
              smartRowRowSpan: 0,
              firstRow: 6,
              lastRow: 6,
              value: F(6),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [],
              restColumns: [],
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(6)],
            },
          ],
        },
      ],
    });
  });

  it('lays out a groupable two-column multi-cell table', () => {
    const columnValues: Interpreter.ResultTable = [
      [F(1), F(2), F(1)],
      [F(4), F(5), F(6)],
    ];
    const columnTypes: SerializedType[] = [
      { kind: 'number', unit: null },
      { kind: 'number', unit: null },
    ];

    const table = {
      value: columnValues,
      type: columnTypes,
    };

    expect(layoutPowerData(table.value, table.type)).toEqual({
      layout: [
        {
          headerRowSpan: 4,
          smartRowRowSpan: 1,
          firstRow: 0,
          lastRow: 3,
          value: F(1),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 1,
              smartRowRowSpan: 0,
              value: F(4),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [],
              restColumns: [],
              firstRow: 0,
              lastRow: 0,
            },
            {
              headerRowSpan: 1,
              smartRowRowSpan: 0,
              value: F(6),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [],
              restColumns: [],
              firstRow: 1,
              lastRow: 1,
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(4), F(6)],
            },
          ],
        },
        {
          headerRowSpan: 3,
          smartRowRowSpan: 1,
          firstRow: 4,
          lastRow: 6,
          value: F(2),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 1,
              smartRowRowSpan: 0,
              firstRow: 4,
              lastRow: 4,
              value: F(5),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [],
              restColumns: [],
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(5)],
            },
          ],
        },
      ],
    });
  });

  it.only('lays out an ungroupable three-column multi-cell table', () => {
    const columnValues: Interpreter.ResultTable = [
      [F(1), F(2), F(3)],
      [F(4), F(5), F(6)],
      [F(7), F(8), F(9)],
    ];
    const columnTypes: SerializedType[] = [
      { kind: 'number', unit: null },
      { kind: 'number', unit: null },
      { kind: 'number', unit: null },
    ];

    const table = {
      value: columnValues,
      type: columnTypes,
    };

    expect(layoutPowerData(table.value, table.type)).toEqual({
      layout: [
        {
          headerRowSpan: 6,
          smartRowRowSpan: 1,
          value: F(1),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 3,
              smartRowRowSpan: 1,
              firstRow: 0,
              lastRow: 2,
              value: F(4),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [
                {
                  headerRowSpan: 1,
                  smartRowRowSpan: 0,
                  firstRow: 0,
                  lastRow: 0,
                  value: F(7),
                  type: {
                    kind: 'number',
                    unit: null,
                  },
                  rest: [],
                  restColumns: [],
                },
              ],
              restColumns: [
                {
                  type: {
                    kind: 'number',
                    unit: null,
                  },
                  value: [F(7)],
                },
              ],
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(4)],
            },
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(7)],
            },
          ],
          firstRow: 0,
          lastRow: 5,
        },
        {
          headerRowSpan: 6,
          smartRowRowSpan: 1,
          value: F(2),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 3,
              smartRowRowSpan: 1,
              value: F(5),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [
                {
                  headerRowSpan: 1,
                  smartRowRowSpan: 0,
                  value: F(8),
                  type: {
                    kind: 'number',
                    unit: null,
                  },
                  rest: [],
                  restColumns: [],
                  firstRow: 6,
                  lastRow: 6,
                },
              ],
              restColumns: [
                {
                  type: {
                    kind: 'number',
                    unit: null,
                  },
                  value: [F(8)],
                },
              ],
              firstRow: 6,
              lastRow: 8,
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(5)],
            },
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(8)],
            },
          ],
          firstRow: 6,
          lastRow: 11,
        },
        {
          headerRowSpan: 6,
          smartRowRowSpan: 1,
          value: F(3),
          type: {
            kind: 'number',
            unit: null,
          },
          rest: [
            {
              headerRowSpan: 3,
              smartRowRowSpan: 1,
              value: F(6),
              type: {
                kind: 'number',
                unit: null,
              },
              rest: [
                {
                  headerRowSpan: 1,
                  smartRowRowSpan: 0,
                  value: F(9),
                  type: {
                    kind: 'number',
                    unit: null,
                  },
                  rest: [],
                  restColumns: [],
                  firstRow: 12,
                  lastRow: 12,
                },
              ],
              restColumns: [
                {
                  type: {
                    kind: 'number',
                    unit: null,
                  },
                  value: [F(9)],
                },
              ],
              firstRow: 12,
              lastRow: 14,
            },
          ],
          restColumns: [
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(6)],
            },
            {
              type: {
                kind: 'number',
                unit: null,
              },
              value: [F(9)],
            },
          ],
          firstRow: 12,
          lastRow: 17,
        },
      ],
    });
  });
});
