import { MyEditor, TableElement } from '@decipad/editor-types';
import { AST, Computer, getExprRef } from '@decipad/computer';
import { ParseError } from '../types';
import { headerToColumn } from './headerToColumn';
import { tableExpression } from './tableExpression';

export interface ColumnAssign {
  blockId: string;
  column?: AST.TableColumnAssign;
  parseErrors: ParseError[];
}

export interface GetTableAstNodeFromTableElementResult {
  id: string;
  name: string;
  expression: AST.Table;
  columnAssigns: ColumnAssign[];
  parseErrors: ParseError[];
}

export const getTableAstNodeFromTableElement = async (
  _editor: MyEditor,
  computer: Computer,
  table: TableElement
): Promise<GetTableAstNodeFromTableElementResult> => {
  const [, headerRow, ...dataRows] = table.children;
  const tableName = getExprRef(table.id);

  const columns = await Promise.all(
    headerRow.children.map(async (th, columnIndex) =>
      headerToColumn({ computer, th, columnIndex, tableName, table, dataRows })
    )
  );

  return tableExpression(table, tableName, columns);
};
