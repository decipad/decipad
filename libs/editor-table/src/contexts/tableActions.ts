import {
  TableCellType,
  TableElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { useCallback } from 'react';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';

export interface TableActions {
  onChangeVariableName: (newVarName: string) => void;
  onChangeColumnWidth: (columnIndex: number, width: number) => void;
  onChangeColumnName: (columnIndex: number, newColumnName: string) => void;
  onChangeColumnType: (
    columnIndex: number,
    newColumnType: TableCellType
  ) => void;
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
      const columnHeader = element.children[0].children[columnIndex];
      if (columnHeader) {
        const path = ReactEditor.findPath(editor, columnHeader);
        Transforms.insertText(editor, newColumnName, {
          at: [...path, 0],
        });
      }
    },
    [editor, element.children]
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

  return {
    onChangeVariableName,
    onChangeColumnWidth,
    onChangeColumnName,
    onChangeColumnType,
  };
};
