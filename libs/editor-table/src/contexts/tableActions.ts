import {
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  TableCellElement,
  TableCellType,
  TableElement,
  TableHeaderElement,
  TableRowElement,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { useCallback } from 'react';
import { Node, Transforms } from 'slate';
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
  element: TableElement
): TableActions => {
  const onChangeVariableName = useCallback(
    (variableName: string) => {
      const path = ReactEditor.findPath(editor, element);
      Transforms.setNodes<TableElement>(editor, { variableName }, { at: path });
    },
    [editor, element]
  );

  const onDelete = useCallback(() => {
    const path = ReactEditor.findPath(editor, element);
    Transforms.delete(editor, { at: path });
  }, [editor, element]);

  const onChangeColumnWidth = useCallback(
    (columnIndex: number, width: number) => {
      const columnHeader = element.children[0].children[columnIndex];
      if (columnHeader) {
        const path = ReactEditor.findPath(editor, columnHeader);
        Transforms.setNodes<TableHeaderElement>(
          editor,
          { columnWidth: width },
          { at: path }
        );
      }
    },
    [editor, element]
  );

  const onChangeColumnName = useCallback(
    (columnIndex: number, newColumnName: string) => {
      const tablePath = ReactEditor.findPath(editor, element);
      const columnHeader = element.children[0].children[columnIndex];
      if (columnHeader) {
        const path = [...tablePath, 0, columnIndex];
        Transforms.insertText(editor, newColumnName, {
          at: path,
        });
      }
    },
    [editor, element]
  );

  const onChangeColumnType = useCallback(
    (columnIndex: number, cellType: TableCellType) => {
      const path = ReactEditor.findPath(editor, element);
      const columnHeader = element.children[0].children[columnIndex];
      if (columnHeader) {
        Transforms.setNodes<TableHeaderElement>(
          editor,
          { cellType },
          {
            at: [...path, 0, columnIndex],
          }
        );
      }
    },
    [editor, element]
  );

  const onAddColumn = useCallback(() => {
    const tablePath = ReactEditor.findPath(editor, element);
    const rows = element.children;
    const [head, ...body] = rows;
    const existingColumnCount = head.children.length;
    Transforms.insertNodes<TableHeaderElement>(
      editor,
      {
        id: nanoid(),
        type: ELEMENT_TH,
        cellType: { kind: 'string' },
        children: [{ text: `col${existingColumnCount + 1}` }],
      } as Node,
      {
        at: [...tablePath, 0, existingColumnCount],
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
          at: [...tablePath, rowIndex + 1, existingColumnCount],
        }
      );
    });
  }, [editor, element]);

  const onRemoveColumn = useCallback(
    (columnHeaderId: string) => {
      const tablePath = ReactEditor.findPath(editor, element);
      const rows = element.children;
      const headerRow = rows[0];
      const columns = headerRow.children;
      const columnIndex = columns.findIndex(
        (column) => column.id === columnHeaderId
      );
      if (columnIndex >= 0) {
        rows.forEach((_row, rowIndex) => {
          Transforms.delete(editor, {
            at: [...tablePath, rowIndex, columnIndex],
          });
        });
      }
    },
    [editor, element]
  );

  const onAddRow = useCallback(() => {
    const tablePath = ReactEditor.findPath(editor, element);
    const rowCount = element.children.length;
    const columnCount = element.children[0].children.length;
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
      at: [...tablePath, rowCount],
    });
  }, [editor, element]);

  const onRemoveRow = useCallback(
    (id: string) => {
      const tablePath = ReactEditor.findPath(editor, element);
      const rowIndex = element.children.findIndex((row) => row.id === id);
      if (rowIndex < 0) {
        throw new Error(
          `count not find row with id ${id} in ${JSON.stringify(
            element.children
          )}`
        );
      }
      Transforms.delete(editor, { at: [...tablePath, rowIndex] });
    },
    [editor, element]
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
