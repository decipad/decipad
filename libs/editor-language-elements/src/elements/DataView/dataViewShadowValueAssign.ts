import {
  AST,
  Program,
  getExprRef,
  shadowExprRef,
  statementToIdentifiedBlock,
} from '@decipad/remote-computer';
import { DataViewElement } from '@decipad/editor-types';
import { N } from '@decipad/number';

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
          let rounding: number | string = parseInt(header.rounding, 10);
          if (isNaN(rounding)) {
            rounding = header.rounding;
          }
          const roundingArg: AST.Expression =
            typeof rounding === 'number'
              ? {
                  type: 'literal',
                  args: ['number', N(rounding)],
                }
              : {
                  type: 'ref',
                  args: [rounding],
                };
          return [
            {
              type: 'table-column',
              args: [
                {
                  type: 'coldef',
                  args: [header.label],
                },
                {
                  type: 'column',
                  args: [
                    {
                      type: 'column-items',
                      args: [
                        {
                          type: 'function-definition',
                          args: [
                            { type: 'funcdef', args: [''] }, // lambda: empty function name
                            {
                              type: 'argument-names',
                              args: [{ type: 'def', args: ['columnValue'] }],
                            },
                            {
                              type: 'block',
                              id: `${preAggregationsTableBlockId}-${header.label}`,
                              args: [
                                {
                                  type: 'function-call',
                                  args: [
                                    // we always call the round(Column, precision) function, but the second argument varies according to the user's choice
                                    { type: 'funcref', args: ['round'] },
                                    {
                                      type: 'argument-list',
                                      args: [
                                        { type: 'ref', args: ['columnValue'] },
                                        roundingArg,
                                      ],
                                    },
                                  ],
                                },
                              ],
                            },
                          ],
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
