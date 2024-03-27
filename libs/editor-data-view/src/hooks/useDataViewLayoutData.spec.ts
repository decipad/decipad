import { N } from '@decipad/number';
import { Unknown, Value } from '@decipad/remote-computer';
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
          value: Value.Tree.empty(Unknown),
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
            Unknown,
            [Value.Tree.from(N(1), [], [], 0)],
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
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 0,
          "type": undefined,
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        },
      ]
    `);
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
            Unknown,
            [1, 2, 3].map((n) => Value.Tree.from(N(n), [], [], 1)),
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
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        },
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 2n,
            "s": 1n,
          },
        },
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 3n,
            "s": 1n,
          },
        },
      ]
    `);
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
            Unknown,
            [
              Value.Tree.from(N(1), [], [], 2),
              Value.Tree.from(N(2), [], [], 1),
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
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 2,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        },
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 2n,
            "s": 1n,
          },
        },
      ]
    `);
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
            Unknown,
            [
              Value.Tree.from(N(1), [Value.Tree.from(N(4), [], [], 1)], [], 1),
              Value.Tree.from(N(2), [Value.Tree.from(N(4), [], [], 1)], [], 1),
              Value.Tree.from(N(3), [Value.Tree.from(N(5), [], [], 1)], [], 1),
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
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [
            Object {
              "aggregationExpression": "TODO: implement aggregationExpression",
              "aggregationResult": undefined,
              "children": Array [],
              "collapsible": false,
              "elementType": "group",
              "id": "//",
              "replicaCount": 1,
              "type": Object {
                "kind": "number",
                "unit": null,
              },
              "value": DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 4n,
                "s": 1n,
              },
            },
          ],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        },
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [
            Object {
              "aggregationExpression": "TODO: implement aggregationExpression",
              "aggregationResult": undefined,
              "children": Array [],
              "collapsible": false,
              "elementType": "group",
              "id": "//",
              "replicaCount": 1,
              "type": Object {
                "kind": "number",
                "unit": null,
              },
              "value": DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 4n,
                "s": 1n,
              },
            },
          ],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 2n,
            "s": 1n,
          },
        },
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [
            Object {
              "aggregationExpression": "TODO: implement aggregationExpression",
              "aggregationResult": undefined,
              "children": Array [],
              "collapsible": false,
              "elementType": "group",
              "id": "//",
              "replicaCount": 1,
              "type": Object {
                "kind": "number",
                "unit": null,
              },
              "value": DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 5n,
                "s": 1n,
              },
            },
          ],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 3n,
            "s": 1n,
          },
        },
      ]
    `);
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
            Unknown,
            [
              Value.Tree.from(
                N(1),
                [
                  Value.Tree.from(N(4), [], [], 1),
                  Value.Tree.from(N(6), [], [], 1),
                ],

                [],
                2
              ),
              Value.Tree.from(N(2), [Value.Tree.from(N(5), [], [], 1)], [], 1),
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
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": true,
          "elementType": "group",
          "id": "/",
          "replicaCount": 2,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 1n,
            "s": 1n,
          },
        },
        Object {
          "aggregationExpression": "TODO: implement aggregationExpression",
          "aggregationResult": undefined,
          "children": Array [
            Object {
              "aggregationExpression": "TODO: implement aggregationExpression",
              "aggregationResult": undefined,
              "children": Array [],
              "collapsible": false,
              "elementType": "group",
              "id": "//",
              "replicaCount": 1,
              "type": Object {
                "kind": "number",
                "unit": null,
              },
              "value": DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 5n,
                "s": 1n,
              },
            },
          ],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": DeciNumber {
            "d": 1n,
            "infinite": false,
            "n": 2n,
            "s": 1n,
          },
        },
      ]
    `);
  });
});
