import {
  AST,
  getExprRef,
  statementToIdentifiedBlock,
} from '@decipad/remote-computer';
import { DataViewElement } from '@decipad/editor-types';

export const ganerateAssembledTableDef = (dataView: DataViewElement) => {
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
