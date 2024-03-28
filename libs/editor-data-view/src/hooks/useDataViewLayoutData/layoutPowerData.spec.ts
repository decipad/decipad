import {
  AST,
  IdentifiedBlock,
  Program,
  Result,
  Unknown,
  Value,
  buildResult,
  decilang,
  getRemoteComputer,
} from '@decipad/remote-computer';
import { layoutPowerData } from './layoutPowerData';
import { nanoid } from 'nanoid';
import { getDefined } from '@decipad/utils';

const programBlock = (
  statement: AST.Statement,
  blockId = nanoid()
): IdentifiedBlock => {
  return {
    type: 'identified-block',
    id: blockId,
    block: {
      id: blockId,
      type: 'block',
      args: [statement],
    },
  };
};

const toProgram = (code: AST.Statement[]): Program => {
  return code.map((c, index) => programBlock(c, `block-${index}`));
};

describe('layoutPowerData', () => {
  it('works with an empty tree', async () => {
    expect(
      await layoutPowerData({
        tableName: 'TableName',
        tree: buildResult(
          {
            kind: 'tree',
            columnTypes: [],
            columnNames: [],
          },
          Value.Tree.from(Unknown, [], [])
        ),
        aggregationTypes: [],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchInlineSnapshot(`Array []`);
  });

  it('works with one column one group tree and aggregation', async () => {
    const computer = getRemoteComputer();
    const results = await computer.computeRequest({
      program: toProgram([
        decilang`DataTable = {
          Column1 = ["A"]
        }`,
        decilang`Empty = {}`,
        decilang`Aggregate(x) = count(unique(x))`,
        decilang`Aggregations = {
          Column1 = Aggregate
        }`,
        decilang`Tree = tree(DataTable, Empty, Empty, Aggregations)`,
      ]),
    });
    const tree = getDefined(
      results?.blockResults['block-4']?.result,
      'no result for block-4'
    ) as Result.Result<'tree'>;
    expect(tree).toMatchInlineSnapshot(`
      Object {
        "type": Object {
          "columnNames": Array [
            "Column1",
          ],
          "columnTypes": Array [
            Object {
              "kind": "string",
            },
          ],
          "kind": "tree",
        },
        "value": Tree {
          "children": Array [
            Tree {
              "children": Array [],
              "columns": Array [],
              "originalCardinality": 1,
              "root": "A",
            },
          ],
          "columns": Array [
            Object {
              "aggregation": DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 1n,
                "s": 1n,
              },
              "name": "Column1",
            },
          ],
          "originalCardinality": 1,
          "root": Symbol(unknown),
        },
      }
    `);
    expect(
      await layoutPowerData({
        tableName: 'TableName',
        tree,
        aggregationTypes: ['string:count-unique'],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "aggregationExpression": "(filter(TableName, TableName.Column1 == \\"A\\")).Column1",
          "aggregationResult": undefined,
          "children": Array [],
          "collapsible": false,
          "elementType": "group",
          "id": "/",
          "replicaCount": 1,
          "type": Object {
            "kind": "string",
          },
          "value": "A",
        },
        Object {
          "aggregationExpression": "count(unique(TableName.Column1))",
          "children": Array [],
          "elementType": "smartrow",
          "global": true,
          "type": Object {
            "kind": "string",
          },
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
});
