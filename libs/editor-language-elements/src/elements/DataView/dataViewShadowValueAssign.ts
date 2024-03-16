import {
  AST,
  Program,
  getExprRef,
  shadowExprRef,
  statementToIdentifiedBlock,
} from '@decipad/remote-computer';
import { DataViewElement } from '@decipad/editor-types';

// assembled table from the source table and data view columns
const ganerateAssembledTableDef = (dataView: DataViewElement) => {
  const { varName: sourceVarName } = dataView;
  const [, headerRow] = dataView.children;
  const assembledTableBlockId = `${dataView.id}-assembledTable`;

  return statementToIdentifiedBlock(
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
};

// pre-aggregations functions table
const generatePreAggregationsTableDef = (dataView: DataViewElement) => {
  const { varName: sourceVarName } = dataView;
  const [, headerRow] = dataView.children;
  const preAggregationsTableBlockId = `${dataView.id}-preAggregations`;

  return statementToIdentifiedBlock(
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
                  args: [header.label],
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
};

const generatePostAggregationsTableDef = (dataView: DataViewElement) => {
  // post-aggregations params table
  const { varName: sourceVarName } = dataView;
  const [, headerRow] = dataView.children;
  const postAggregationsTableBlockId = `${dataView.id}-postAggregations`;
  return statementToIdentifiedBlock(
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
                  args: [header.label],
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
};
export const dataViewShadowValueAssign = (
  dataView: DataViewElement
): Program => {
  const assembledTableDef = ganerateAssembledTableDef(dataView);
  const preAggregationsTableDef = generatePreAggregationsTableDef(dataView);
  const postAggregationsTableDef = generatePostAggregationsTableDef(dataView);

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
                  args: [getExprRef(assembledTableDef.id)],
                },
                {
                  type: 'ref',
                  args: [getExprRef(preAggregationsTableDef.id)],
                },
                {
                  type: 'ref',
                  args: [getExprRef(postAggregationsTableDef.id)],
                },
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
