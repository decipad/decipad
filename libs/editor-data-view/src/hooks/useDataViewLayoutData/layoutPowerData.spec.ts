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

  it('works with one column one group tree', async () => {
    const computer = getRemoteComputer();
    const results = await computer.computeRequest({
      program: toProgram([
        decilang`DataTable = {
          Column1 = [1]
        }`,
        decilang`Tree = tree(DataTable)`,
      ]),
    });
    const tree = getDefined(
      results?.blockResults['block-1']?.result,
      'no result for block-1'
    ) as Result.Result<'tree'>;
    expect(tree).toMatchInlineSnapshot(`
      Object {
        "type": Object {
          "columnNames": Array [
            "Column1",
          ],
          "columnTypes": Array [
            Object {
              "kind": "number",
              "unit": null,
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
              "root": DeciNumber {
                "d": 1n,
                "infinite": false,
                "n": 1n,
                "s": 1n,
              },
            },
          ],
          "columns": Array [
            Object {
              "aggregation": undefined,
              "aggregationName": undefined,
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
        aggregationTypes: [undefined],
        expandedGroups: [],
        preventExpansion: false,
        rotate: false,
      })
    ).toMatchInlineSnapshot(`
      Array [
        Object {
          "aggregationExpression": "(filter(TableName, TableName.Column1 == 1)).Column1",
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
          "aggregationExpression": "(TableName).Column1",
          "children": Array [],
          "elementType": "smartrow",
          "global": true,
          "type": Object {
            "kind": "number",
            "unit": null,
          },
          "value": undefined,
        },
      ]
    `);
  });
});
