import { N } from '@decipad/number';
import { Value } from '@decipad/remote-computer';
import { layoutPowerData } from './useDataViewLayoutData';

describe('layoutPowerData', () => {
  it('lays out an empty table', async () => {
    expect(
      await layoutPowerData({
        tableName: 'tableName',
        tree: {
          type: {
            kind: 'tree',
            columnTypes: [],
            columnNames: [],
          },
          value: Value.Tree.empty(Value.UnknownValue),
        },
        aggregationTypes: [],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toEqual([]);
  });

  it('lays out empty a one-column one-cell table', async () => {
    expect(
      await layoutPowerData({
        tableName: 'tableName',
        tree: {
          type: {
            kind: 'tree',
            columnTypes: [],
            columnNames: [],
          },
          value: Value.Tree.from(
            Value.UnknownValue,
            [Value.Tree.from(Value.NumberValue.fromValue(N(1)), [], [], 0)],
            [
              {
                name: 'columnName',
                aggregation: undefined,
              },
            ],
            1
          ),
        },
        aggregationTypes: [],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchObject([
      {
        children: [],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(1),
      },
    ]);
  });

  it('lays out an un-groupable one-column multi-cell table', async () => {
    expect(
      await layoutPowerData({
        tableName: 'tableName',
        tree: {
          type: {
            kind: 'tree',
            columnTypes: [{ kind: 'number', unit: null }],
            columnNames: ['columnName'],
          },
          value: Value.Tree.from(
            Value.UnknownValue,
            [1, 2, 3].map((n) =>
              Value.Tree.from(Value.NumberValue.fromValue(N(n)), [], [], 1)
            ),
            [
              {
                name: 'columnName',
                aggregation: undefined,
              },
            ],
            1
          ),
        },
        aggregationTypes: [],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchObject([
      {
        children: [],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(1),
      },
      {
        children: [],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(2),
      },
      {
        children: [],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(3),
      },
    ]);
  });

  it('lays out a groupable one-column multi-cell table', async () => {
    expect(
      await layoutPowerData({
        tableName: 'tableName',
        tree: {
          type: {
            kind: 'tree',
            columnTypes: [{ kind: 'number', unit: null }],
            columnNames: ['columnName'],
          },
          value: Value.Tree.from(
            Value.UnknownValue,
            [
              Value.Tree.from(Value.NumberValue.fromValue(N(1)), [], [], 2),
              Value.Tree.from(Value.NumberValue.fromValue(N(2)), [], [], 1),
            ],
            [
              {
                name: 'columnName',
                aggregation: undefined,
              },
            ],
            1
          ),
        },
        aggregationTypes: [],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchObject([
      {
        children: [],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(1),
      },
      {
        children: [],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(2),
      },
    ]);
  });

  it('lays out a un-groupable two-column multi-cell table', async () => {
    expect(
      await layoutPowerData({
        tableName: 'tableName',
        tree: {
          type: {
            kind: 'tree',
            columnTypes: [
              { kind: 'number', unit: null },
              { kind: 'number', unit: null },
            ],
            columnNames: ['Column1', 'Column2'],
          },
          value: Value.Tree.from(
            Value.UnknownValue,
            [
              Value.Tree.from(
                Value.NumberValue.fromValue(N(1)),
                [Value.Tree.from(Value.NumberValue.fromValue(N(4)), [], [], 1)],
                [],
                1
              ),
              Value.Tree.from(
                Value.NumberValue.fromValue(N(2)),
                [Value.Tree.from(Value.NumberValue.fromValue(N(4)), [], [], 1)],
                [],
                1
              ),
              Value.Tree.from(
                Value.NumberValue.fromValue(N(3)),
                [Value.Tree.from(Value.NumberValue.fromValue(N(5)), [], [], 1)],
                [],
                1
              ),
            ],
            [
              {
                name: 'columnName',
                aggregation: undefined,
              },
            ],
            1
          ),
        },
        aggregationTypes: [],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchObject([
      {
        children: [
          {
            children: [],
            collapsible: false,
            columnIndex: 1,
            elementType: 'group',
            type: {
              kind: 'number',
              unit: null,
            },
            value: N(4),
          },
        ],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(1),
      },
      {
        children: [
          {
            children: [],
            collapsible: false,
            columnIndex: 1,
            elementType: 'group',
            type: {
              kind: 'number',
              unit: null,
            },
            value: N(5),
          },
        ],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(2),
      },
      {
        children: [
          {
            children: [],
            collapsible: false,
            columnIndex: 1,
            elementType: 'group',
            type: {
              kind: 'number',
              unit: null,
            },
            value: N(6),
          },
        ],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(3),
      },
    ]);
  });

  it('lays out a groupable two-column multi-cell table', async () => {
    expect(
      await layoutPowerData({
        tableName: 'tableName',
        tree: {
          type: {
            kind: 'tree',
            columnTypes: [
              { kind: 'number', unit: null },
              { kind: 'number', unit: null },
            ],
            columnNames: ['Column1', 'Column2'],
          },
          value: Value.Tree.from(
            Value.UnknownValue,
            [
              Value.Tree.from(
                Value.NumberValue.fromValue(N(1)),
                [
                  Value.Tree.from(Value.NumberValue.fromValue(N(4)), [], [], 1),
                  Value.Tree.from(Value.NumberValue.fromValue(N(6)), [], [], 1),
                ],
                [],
                2
              ),
              Value.Tree.from(
                Value.NumberValue.fromValue(N(2)),
                [Value.Tree.from(Value.NumberValue.fromValue(N(5)), [], [], 1)],
                [],
                1
              ),
            ],
            [
              {
                name: 'columnName',
                aggregation: undefined,
              },
            ],
            1
          ),
        },
        aggregationTypes: [],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchObject([
      {
        children: [],
        collapsible: true,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: {
          d: 1n,
          n: 1n,
          s: 1n,
        },
      },
      {
        children: [
          {
            children: [],
            collapsible: false,
            columnIndex: 1,
            elementType: 'group',
            type: {
              kind: 'number',
              unit: null,
            },
            value: N(5),
          },
        ],
        collapsible: false,
        columnIndex: 0,
        elementType: 'group',
        type: {
          kind: 'number',
          unit: null,
        },
        value: N(2),
      },
    ]);
  });
});
