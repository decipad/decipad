import React, { useCallback, useState } from 'react';

import {
  findColumnByCell,
  findSwappableColumns,
  getHoverDirection,
  useTableActions,
} from '@decipad/editor-table';
import {
  MyEditor,
  TableElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import {
  findNodePath,
  focusEditor,
  getStartPoint,
  hasNode,
  setSelection,
} from '@udecode/plate';
import {
  CellDndProps,
  ColumnDropLine,
  TableDndContext,
} from '../../contexts/TableDndContext';

export const TableDndProvider = ({
  editor,
  table,
  children,
}: React.PropsWithChildren<{
  editor: MyEditor;
  table: TableElement;
}>) => {
  const { onMoveColumn } = useTableActions(editor, table);
  const [columnDropLine, setColumnDropLine] = useState<ColumnDropLine | null>(
    null
  );
  const dropLine = columnDropLine?.direction;

  const onCellHover = useCallback(
    ({ dragItem: dragItemCell, monitor, cell }: CellDndProps) => {
      const column = findColumnByCell(editor, table, cell);
      const dragItem = findColumnByCell(editor, table, dragItemCell);

      if (!column) return;
      if (!dragItem) return;

      const direction = getHoverDirection(editor, {
        monitor,
        element: cell,
        dragItem,
      });

      if (dropLine !== direction) {
        const element = cell as TableHeaderElement;
        setColumnDropLine(direction ? { direction, element } : null);
      }

      const swapCtx = {
        editor,
        table,
        column,
      };

      const columns = findSwappableColumns(swapCtx, dragItem, monitor);
      if (!columns) return;

      focusEditor(editor);

      const tablePath = findNodePath(editor, table);
      if (!tablePath) return;

      const thPath = [...tablePath, 1, columns[1]];
      if (hasNode(editor, thPath)) {
        const newFocus = getStartPoint(editor, thPath);
        setSelection(editor, {
          focus: newFocus,
          anchor: newFocus,
        });
      }
    },
    [dropLine, editor, table]
  );

  const onCellDrop = useCallback(
    ({ dragItem: dragItemCell, monitor, cell }: CellDndProps) => {
      const column = findColumnByCell(editor, table, cell);
      const dragItem = findColumnByCell(editor, table, dragItemCell);

      if (!column) return;
      if (!dragItem) return;

      const swapCtx = {
        editor,
        table,
        column,
      };

      const columns = findSwappableColumns(swapCtx, dragItem, monitor);

      if (columns) {
        onMoveColumn(...columns);
      }
    },
    [editor, onMoveColumn, table]
  );

  const onCellDragEnd = useCallback(
    () => setColumnDropLine(null),
    [setColumnDropLine]
  );

  return (
    <TableDndContext.Provider
      value={{ onCellHover, onCellDrop, onCellDragEnd, columnDropLine }}
    >
      {children}
    </TableDndContext.Provider>
  );
};
