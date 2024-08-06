import { N } from '@decipad/number';
import { Unknown } from '@decipad/language-interfaces';
import { ScopedRealm, Value, buildType, makeInferContext } from '..';
import { treeToTable } from './treeToTable';

describe('treeToTable value', () => {
  const emptyMeta = {
    labels: undefined,
  };

  it('works on empty tree value', async () => {
    const tableValue = await treeToTable.value(
      new ScopedRealm(undefined, makeInferContext()),
      buildType.tree({
        columnNames: [],
        columnTypes: [],
      }),
      Value.Tree.from(Unknown, undefined, [], [])
    );
    expect(tableValue).toMatchInlineSnapshot(`
      Table {
        "columnNames": Array [],
        "columns": Array [],
      }
    `);
  });

  it('works on a one column one value tree value', async () => {
    const tableValue = await treeToTable.value(
      new ScopedRealm(undefined, makeInferContext()),
      buildType.tree({
        columnNames: ['Col1'],
        columnTypes: [buildType.number()],
      }),
      Value.Tree.from(
        Unknown,
        undefined,
        [Value.Tree.from(N(1), undefined, [], [])],
        [
          {
            name: 'Col1',
            aggregation: {
              type: { kind: 'number' },
              value: N(1),
              meta: emptyMeta,
            },
          },
        ]
      )
    );
    expect(tableValue).toMatchInlineSnapshot(`
      Table {
        "columnNames": Array [
          "Col1",
        ],
        "columns": Array [
          Column {
            "_values": Array [
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 1n,
                  "s": 1n,
                },
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
        ],
      }
    `);
  });

  it('works on a one column 3 value tree value', async () => {
    const tableValue = await treeToTable.value(
      new ScopedRealm(undefined, makeInferContext()),
      buildType.tree({
        columnNames: ['Col1'],
        columnTypes: [buildType.number()],
      }),
      Value.Tree.from(
        Unknown,
        undefined,
        [
          Value.Tree.from(
            N(1),
            undefined,
            [],
            [
              {
                name: 'Col1',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
            ]
          ),
          Value.Tree.from(
            N(2),
            undefined,
            [],
            [
              {
                name: 'Col1',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
            ]
          ),
          Value.Tree.from(
            N(3),
            undefined,
            [],
            [
              {
                name: 'Col1',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
            ]
          ),
        ],
        []
      )
    );
    expect(tableValue).toMatchInlineSnapshot(`
      Table {
        "columnNames": Array [
          "Col1",
        ],
        "columns": Array [
          Column {
            "_values": Array [
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 1n,
                  "s": 1n,
                },
              },
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 2n,
                  "s": 1n,
                },
              },
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 3n,
                  "s": 1n,
                },
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
        ],
      }
    `);
  });

  it('works on a two column 1 row tree value', async () => {
    const tableValue = await treeToTable.value(
      new ScopedRealm(undefined, makeInferContext()),
      buildType.tree({
        columnNames: ['Col1', 'Col2'],
        columnTypes: [buildType.number(), buildType.string()],
      }),
      Value.Tree.from(
        Unknown,
        undefined,
        [
          Value.Tree.from(
            N(1),
            undefined,
            [
              Value.Tree.from(
                'A',
                undefined,
                [],
                [
                  {
                    name: 'Col2',
                    aggregation: {
                      type: { kind: 'number' },
                      value: N(1),
                      meta: emptyMeta,
                    },
                  },
                ]
              ),
            ],
            [
              {
                name: 'Col1',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
              {
                name: 'Col2',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
            ]
          ),
        ],
        []
      )
    );
    expect(tableValue).toMatchInlineSnapshot(`
      Table {
        "columnNames": Array [
          "Col1",
          "Col2",
        ],
        "columns": Array [
          Column {
            "_values": Array [
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 1n,
                  "s": 1n,
                },
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
          Column {
            "_values": Array [
              StringValue {
                "value": "1",
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
        ],
      }
    `);
  });

  it('works on a two column 3 rows tree value', async () => {
    const tableValue = await treeToTable.value(
      new ScopedRealm(undefined, makeInferContext()),
      buildType.tree({
        columnNames: ['Col1', 'Col2'],
        columnTypes: [buildType.number(), buildType.string()],
      }),
      Value.Tree.from(
        Unknown,
        undefined,
        [
          Value.Tree.from(
            N(1),
            undefined,
            [
              Value.Tree.from(
                'A',
                undefined,
                [],
                [
                  {
                    name: 'Col2',
                    aggregation: {
                      type: { kind: 'number' },
                      value: N(1),
                      meta: emptyMeta,
                    },
                  },
                ]
              ),
            ],
            [
              {
                name: 'Col1',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
              {
                name: 'Col2',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
            ]
          ),
          Value.Tree.from(
            N(2),
            undefined,
            [
              Value.Tree.from(
                'B',
                undefined,
                [],
                [
                  {
                    name: 'Col2',
                    aggregation: {
                      type: { kind: 'number' },
                      value: N(1),
                      meta: emptyMeta,
                    },
                  },
                ]
              ),
            ],
            [
              {
                name: 'Col1',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
              {
                name: 'Col2',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
            ]
          ),
          Value.Tree.from(
            N(3),
            undefined,
            [
              Value.Tree.from(
                'C',
                undefined,
                [],
                [
                  {
                    name: 'Col2',
                    aggregation: {
                      type: { kind: 'number' },
                      value: N(1),
                      meta: emptyMeta,
                    },
                  },
                ]
              ),
            ],
            [
              {
                name: 'Col1',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
              {
                name: 'Col2',
                aggregation: {
                  type: { kind: 'number' },
                  value: N(1),
                  meta: emptyMeta,
                },
              },
            ]
          ),
        ],
        []
      )
    );
    expect(tableValue).toMatchInlineSnapshot(`
      Table {
        "columnNames": Array [
          "Col1",
          "Col2",
        ],
        "columns": Array [
          Column {
            "_values": Array [
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 1n,
                  "s": 1n,
                },
              },
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 2n,
                  "s": 1n,
                },
              },
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 3n,
                  "s": 1n,
                },
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
          Column {
            "_values": Array [
              StringValue {
                "value": "1",
              },
              StringValue {
                "value": "1",
              },
              StringValue {
                "value": "1",
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
        ],
      }
    `);
  });

  it('works on a two column 1 row tree value with dates', async () => {
    const tableValue = await treeToTable.value(
      new ScopedRealm(undefined, makeInferContext()),
      buildType.tree({
        columnNames: ['Col1', 'Col2'],
        columnTypes: [buildType.date('month'), buildType.number()],
      }),
      Value.Tree.from(
        Unknown,
        undefined,
        [
          Value.Tree.from(
            1234567891234n,
            undefined,
            [
              Value.Tree.from(
                N(10),
                undefined,
                [],
                [
                  {
                    name: 'Col2',
                  },
                ]
              ),
            ],
            [
              {
                name: 'Col1',
              },
              {
                name: 'Col2',
              },
            ]
          ),
        ],
        []
      )
    );
    expect(tableValue).toMatchInlineSnapshot(`
      Table {
        "columnNames": Array [
          "Col1",
          "Col2",
        ],
        "columns": Array [
          Column {
            "_values": Array [
              DateValue {
                "moment": 1233446400000n,
                "specificity": "month",
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
          Column {
            "_values": Array [
              NumberValue {
                "value": DeciNumber {
                  "d": 1n,
                  "infinite": false,
                  "n": 10n,
                  "s": 1n,
                },
              },
            ],
            "dataCache": undefined,
            "defaultValue": undefined,
            "dimensionsCache": undefined,
            "meta": Object {
              "labels": undefined,
            },
            "rowCountCache": undefined,
          },
        ],
      }
    `);
  });
});
