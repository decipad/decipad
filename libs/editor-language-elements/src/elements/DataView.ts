import {
  AST,
  Program,
  getExprRef,
  shadowExprRef,
  statementToIdentifiedBlock,
} from '@decipad/remote-computer';
import { DataViewElement, ELEMENT_DATA_VIEW } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { getNodeString } from '@udecode/plate-common';
import { InteractiveLanguageElement } from '../types';

const dataViewShadowValueAssign = (dataView: DataViewElement): Program => {
  const { varName: sourceVarName } = dataView;
  const [, headerRow] = dataView.children;

  // assembled table from the source table and data view columns
  const assembledTableBlockId = `${dataView.id}-assembledTable`;
  const assembledTableDef = statementToIdentifiedBlock(
    assembledTableBlockId,
    {
      type: 'table',
      args: [
        {
          type: 'tabledef',
          args: [getExprRef(assembledTableBlockId)],
        },
        ...headerRow.children.flatMap((header): Array<AST.TableColumn> => {
          if (!header.name) {
            return [];
          }
          return [
            {
              type: 'table-column',
              args: [
                {
                  type: 'coldef',
                  args: [header.label],
                },
                sourceVarName
                  ? {
                      type: 'property-access',
                      args: [
                        {
                          type: 'ref',
                          args: [getExprRef(sourceVarName)],
                        },
                        {
                          type: 'colref',
                          args: [header.label],
                        },
                      ],
                    }
                  : {
                      type: 'noop',
                      args: [],
                    },
              ],
            },
          ];
        }),
      ],
    },
    true,
    dataView.id
  );

  console.log('assembledTableDef', assembledTableDef.block.args[0].args[1]);

  // pre-aggregations params table
  const preAggregationsTableBlockId = `${dataView.id}-preAggregations`;
  const preAggregationsTableDef = statementToIdentifiedBlock(
    preAggregationsTableBlockId,
    {
      type: 'table',
      args: [
        {
          type: 'tabledef',
          args: [getExprRef(preAggregationsTableBlockId)],
        },
        ...headerRow.children.flatMap((header): AST.TableColumn[] => {
          if (!header.rounding || !sourceVarName) {
            return [];
          }
          return [
            {
              type: 'table-column',
              args: [
                {
                  type: 'coldef',
                  args: [header.name],
                },
                {
                  type: 'function-call',
                  args: [
                    {
                      type: 'funcref',
                      args: ['implicit*'],
                    },
                    {
                      type: 'argument-list',
                      args: [
                        {
                          type: 'ref',
                          args: ['round'],
                        },
                        {
                          type: 'ref',
                          args: [header.rounding],
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ];
        }),
      ],
    },
    true,
    dataView.id
  );

  // post-aggregations params table
  const postAggregationsTableBlockId = `${dataView.id}-postAggregations`;
  const postAggregationsTableDef = statementToIdentifiedBlock(
    postAggregationsTableBlockId,
    {
      type: 'table',
      args: [
        {
          type: 'tabledef',
          args: [getExprRef(postAggregationsTableBlockId)],
        },
        ...headerRow.children.flatMap((header): AST.TableColumn[] => {
          if (!header.aggregation || !sourceVarName) {
            return [];
          }
          return [
            {
              type: 'table-column',
              args: [
                {
                  type: 'coldef',
                  args: [header.name],
                },
                {
                  type: 'ref',
                  args: [header.aggregation],
                },
              ],
            },
          ];
        }),
      ],
    },
    true,
    dataView.id
  );

  const treeFormation = statementToIdentifiedBlock(
    `${dataView.id}_shadow`,
    {
      type: 'assign',
      args: [
        {
          type: 'def',
          args: [shadowExprRef(dataView.id)],
        },
        {
          type: 'function-call',
          args: [
            {
              type: 'funcref',
              args: ['tree'],
            },
            {
              type: 'argument-list',
              args: [
                {
                  type: 'ref',
                  args: [getExprRef(assembledTableBlockId)],
                },
                // {
                //   type: 'ref',
                //   args: [getExprRef(preAggregationsTableBlockId)],
                // },
                // {
                //   type: 'ref',
                //   args: [getExprRef(postAggregationsTableBlockId)],
                // },
              ],
            },
          ],
        },
      ],
    },
    true,
    dataView.id
  );

  return [
    assembledTableDef,
    preAggregationsTableDef,
    postAggregationsTableDef,
    treeFormation,
  ];
};

const dataViewToOutputAssign = (_outputName: string): Program => {
  return [];
};

export const DataView: InteractiveLanguageElement = {
  type: ELEMENT_DATA_VIEW,
  getParsedBlockFromElement: (_editor, _computer, element) => {
    assertElementType(element, ELEMENT_DATA_VIEW);
    // const { varName: sourceVarName } = element;
    const [name] = element.children;
    const outputName = getNodeString(name.children[0]);

    const shadowValueAssign: Program = dataViewShadowValueAssign(element);
    const outputValueAssign: Program = dataViewToOutputAssign(outputName);

    return [...shadowValueAssign, ...outputValueAssign];
  },
};
