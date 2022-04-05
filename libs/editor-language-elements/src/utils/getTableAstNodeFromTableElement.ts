import { TableElement } from '@decipad/editor-types';
import { AST, parseOneExpression } from '@decipad/language';
import {
  astColumn,
  astNode,
  getNullReplacementValue,
  parseCell,
} from '@decipad/editor-utils';
import { Node } from 'slate';

export const getTableAstNodeFromTableElement = (
  table: TableElement
): { name: string; expression: AST.Table } => {
  const [caption, headerRow, ...dataRows] = table.children;
  const columns = headerRow.children.map((th, columnIndex) => {
    const { cellType } = th;
    const columnName = Node.string(th);

    const column = (() => {
      if (cellType.kind === 'table-formula') {
        try {
          return parseOneExpression(cellType.source);
        } catch (e) {
          const items = dataRows.map(() => astNode('literal', 'string', ''));
          return astColumn(...items);
        }
      } else {
        const items = dataRows.map((tr) => {
          const td = tr.children[columnIndex];
          return (
            (td && parseCell(cellType, Node.string(td))) ??
            getNullReplacementValue(cellType)
          );
        });
        return astColumn(...items);
      }
    })();

    return astNode('table-column', astNode('coldef', columnName), column);
  });

  return {
    name: Node.string(caption),
    expression: astNode('table', ...columns),
  };
};
