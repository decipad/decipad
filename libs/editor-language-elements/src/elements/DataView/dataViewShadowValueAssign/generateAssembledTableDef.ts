import {
  IdentifiedBlock,
  getExprRef,
  statementToIdentifiedBlock,
} from '@decipad/remote-computer';
import { DataViewElement } from '@decipad/editor-types';

export const generateAssembledTableDef = (
  dataView: DataViewElement
): IdentifiedBlock[] => {
  const { varName: sourceVarName } = dataView;
  const [, headerRow] = dataView.children;
  const assembledTableBlockId = `${dataView.id}-assembledTable`;
  const tableName = getExprRef(assembledTableBlockId);
  const emptyTable = statementToIdentifiedBlock(
    assembledTableBlockId,
    {
      type: 'table',
      args: [
        {
          type: 'tabledef',
          args: [tableName],
        },
      ],
    },
    true,
    [dataView.id, dataView.varName ?? '']
  );

  const columnDefs = headerRow.children.flatMap((header, headerIndex) => {
    if (!header.label) {
      return [];
    }
    return statementToIdentifiedBlock(
      `${assembledTableBlockId}-column-${headerIndex}`,
      {
        type: 'table-column-assign',
        args: [
          {
            type: 'tablepartialdef',
            args: [tableName],
          },
          {
            type: 'coldef',
            args: [`${header.label}_${headerIndex}`],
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
          headerIndex,
        ],
      },
      true,
      [dataView.id, dataView.varName ?? '']
    );
  });

  return [emptyTable, ...columnDefs];
};
