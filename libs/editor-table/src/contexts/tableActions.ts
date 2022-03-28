import {
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  TableCellElement,
  TableCellType,
  TableElement,
  TableHeaderElement,
  TableHeaderRowElement,
  TableRowElement,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { useCallback } from 'react';
import { Editor, Node, Path, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';

export interface TableActions {
  onChangeVariableName: (newVarName: string) => void;
  onDelete: () => void;
  onChangeColumnWidth: (columnIndex: number, width: number) => void;
  onChangeColumnName: (columnIndex: number, newColumnName: string) => void;
  onChangeColumnType: (
    columnIndex: number,
    newColumnType: TableCellType
  ) => void;
  onAddColumn: () => void;
  onRemoveColumn: (columnId: string) => void;
  onAddRow: () => void;
  onRemoveRow: (rowIndex: string) => void;
}

export const useTableActions = (
  editor: ReactEditor,
  path: Path
): TableActions => {
  const onChangeVariableName = useCallback(
    (variableName: string) => {
      Transforms.setNodes<TableElement>(editor, { variableName }, { at: path });
    },
    [editor, path]
  );

  const onDelete = useCallback(() => {
    Transforms.delete(editor, { at: path });
  }, [editor, path]);

  const onChangeColumnWidth = useCallback(
    (columnIndex: number, width: number) => {
      const columnHeaderPath = [...path, 0, columnIndex];
      if (Editor.hasPath(editor, columnHeaderPath)) {
        Transforms.setNodes<TableHeaderElement>(
          editor,
          { columnWidth: width },
          { at: columnHeaderPath }
        );
      }
    },
    [editor, path]
  );

  const onChangeColumnName = useCallback(
    (columnIndex: number, newColumnName: string) => {
      const columnHeaderPath = [...path, 0, columnIndex];
      if (Editor.hasPath(editor, columnHeaderPath)) {
        Transforms.insertText(editor, newColumnName, {
          at: path,
        });
      }
    },
    [editor, path]
  );

  const onChangeColumnType = useCallback(
    (columnIndex: number, cellType: TableCellType) => {
      const columnHeaderPath = [...path, 0, columnIndex];
      if (Editor.hasPath(editor, columnHeaderPath)) {
        Transforms.setNodes<TableHeaderElement>(
          editor,
          { cellType },
          {
            at: [...path, 0, columnIndex],
          }
        );
      }
    },
    [editor, path]
  );

  const onAddColumn = useCallback(() => {
    const headerRowPath = [...path, 0];
    const headerRowEntry = Editor.node(editor, headerRowPath);
    const headerRow = headerRowEntry[0] as TableHeaderRowElement;
    const columnCount = headerRow.children.length;

    const tableEntry = Editor.node(editor, path);
    const table = tableEntry[0] as TableRowElement;
    const [, ...body] = table.children;
    Transforms.insertNodes<TableHeaderElement>(
      editor,
      {
        id: nanoid(),
        type: ELEMENT_TH,
        cellType: { kind: 'string' },
        children: [{ text: `col${columnCount + 1}` }],
      } as Node,
      {
        at: [...path, 0, columnCount],
      }
    );

    body.forEach((_row, rowIndex) => {
      Transforms.insertNodes<TableCellElement>(
        editor,
        {
          id: nanoid(),
          type: ELEMENT_TD,
          cellType: { kind: 'string' },
          children: [{ text: '' }],
        } as TableCellElement,
        {
          at: [...path, rowIndex + 1, columnCount],
        }
      );
    });
  }, [editor, path]);

  const onRemoveColumn = useCallback(
    (columnHeaderId: string) => {
      const headerRowPath = [...path, 0];
      const headerRowEntry = Editor.node(editor, headerRowPath);
      const headerRow = headerRowEntry[0] as TableHeaderRowElement;

      const [table] = Editor.node(editor, path);
      const rows = (table as TableElement).children;
      const columns = headerRow.children;
      const columnIndex = columns.findIndex(
        (column) => column.id === columnHeaderId
      );
      if (columnIndex >= 0) {
        rows.forEach((_row, rowIndex) => {
          try {
            Transforms.delete(editor, {
              at: [...path, rowIndex, columnIndex],
            });
          } catch (err) {
            console.error(err);
          }
        });
      }
    },
    [editor, path]
  );

  const onAddRow = useCallback(() => {
    const headerRowPath = [...path, 0];
    const [table] = Editor.node(editor, path);
    const rowCount = (table as TableElement).children.length;
    const headerRowEntry = Editor.node(editor, headerRowPath);
    const headerRow = headerRowEntry[0] as TableHeaderRowElement;
    const columnCount = headerRow.children.length;
    const emptyCells: TableCellElement[] = Array.from(
      { length: columnCount },
      (): TableCellElement => ({
        id: nanoid(),
        type: ELEMENT_TD,
        children: [{ text: '' }],
      })
    );
    const newRow: TableRowElement = {
      id: nanoid(),
      type: ELEMENT_TR,
      children: emptyCells,
    };
    Transforms.insertNodes<TableRowElement>(editor, newRow, {
      at: [...path, rowCount],
    });
  }, [editor, path]);

  const onRemoveRow = useCallback(
    (id: string) => {
      const [table] = Editor.node(editor, path);
      const rows = (table as TableElement).children;
      const rowIndex = rows.findIndex((row) => row.id === id);
      const rowPath = [...path, rowIndex];
      if (Editor.hasPath(editor, rowPath)) {
        Transforms.delete(editor, { at: rowPath });
      }
    },
    [editor, path]
  );

  return {
    onChangeVariableName,
    onDelete,
    onChangeColumnWidth,
    onChangeColumnName,
    onChangeColumnType,
    onAddColumn,
    onRemoveColumn,
    onAddRow,
    onRemoveRow,
  };
};
