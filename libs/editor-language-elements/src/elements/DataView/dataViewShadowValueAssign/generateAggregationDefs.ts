import {
  AST,
  getExprRef,
  statementToIdentifiedBlock,
} from '@decipad/remote-computer';
import { DataViewElement } from '@decipad/editor-types';
import { IdentifiedBlock } from '@decipad/computer';

export const generateAggregationDefs = (
  dataView: DataViewElement
): IdentifiedBlock[] => {
  const [, headerRow] = dataView.children;
  const aggregationsTableBlockId = `${dataView.id}-aggregations`;
  const customFunctionBlocksPerColumn: [string, IdentifiedBlock][] =
    headerRow.children.map((header) => statementToIdentifiedBlock());
  const aggregationsTableBlock = statementToIdentifiedBlock(
    aggregationsTableBlockId,
    {
      type: 'table',
      args: [
        {
          type: 'tabledef',
          args: [getExprRef(aggregationsTableBlockId)],
        },
        ...customFunctionBlocksPerColumn.map(
          ([columnName, functionBlock]): AST.TableColumn => ({
            type: 'table-column',
            args: [
              {
                type: 'coldef',
                args: [columnName],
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
                            id: `${aggregationsTableBlockId}-${header.label}`,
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
          })
        ),
      ],
    },
    true,
    dataView.id
  );

  return [aggregationsTableBlock, ...customFunctionBlocks];
};
