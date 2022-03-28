import {
  ELEMENT_TH,
  TableCellType,
  TableElement,
  TableHeaderElement,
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
  onRemoveColumn: (columnIndex: number) => void;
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
    console.log('tablePath = ', path);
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
    const tr = element.children[0];
    if (tr) {
      const existingColumnCount = tr.children.length;
      Transforms.insertNodes<TableHeaderElement>(
        editor,
        {
          id: nanoid(),
          type: ELEMENT_TH,
          cellType: { kind: 'string' },
          children: [{ text: '' }],
        } as Node,
        {
          at: [...tablePath, 0, existingColumnCount],
        }
      );
    }
  }, [editor, element]);

  const onRemoveColumn = useCallback(
    (columnIndex: number) => {
      const tablePath = ReactEditor.findPath(editor, element);
      const tr = element.children[0];
      if (tr) {
        Transforms.delete(editor, {
          at: [...tablePath, 0, columnIndex],
        });
      }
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
  };
};
