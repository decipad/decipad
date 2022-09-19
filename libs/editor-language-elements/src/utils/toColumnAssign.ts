import { astNode } from '@decipad/editor-utils';
import { getDefined } from '@decipad/utils';
import { ColumnAssign } from './getTableAstNodeFromTableElement';
import { ColumnParseReturn } from './headerToColumn';

export const toColumnAssign = (
  tableBlockId: string,
  tableName: string,
  column: ColumnParseReturn
): ColumnAssign => {
  return {
    type: 'editor-language-elements-column-assign',
    blockId: column.columnFormulaBlockId ?? tableBlockId,
    column: astNode(
      'table-column-assign',
      astNode('tablepartialdef', tableName),
      astNode('coldef', column.columnName),
      getDefined(column.expression)
    ),
    parseErrors: column.parseErrors,
  };
};
