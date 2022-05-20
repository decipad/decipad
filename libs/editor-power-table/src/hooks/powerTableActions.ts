/* eslint-disable no-underscore-dangle */
import {
  ELEMENT_POWER_TH,
  MyEditor,
  PowerTableElement,
  PowerTableHeader,
} from '@decipad/editor-types';
import { useElementMutatorCallback, withPath } from '@decipad/editor-utils';
import { useCallback } from 'react';
import {
  deleteText,
  findNodePath,
  getNode,
  insertNodes,
  isText,
  withoutNormalizing,
} from '@udecode/plate';
import { SerializedType } from '@decipad/computer';
import { nanoid } from 'nanoid';

interface Column {
  name: string;
  type: SerializedType;
}

export interface TableActions {
  onDelete: () => void;
  onVariableNameChange: (newName: string) => void;
  setDataColumns: (columns: Column[]) => void;
  onMoveColumn: (colIndex: number, newColIndex: number) => void;
}

export const usePowerTableActions = (
  editor: MyEditor,
  element: PowerTableElement
): TableActions => {
  const onDelete = useCallback(() => {
    withPath(editor, element, (path) => {
      deleteText(editor, { at: path });
    });
  }, [editor, element]);

  const onVariableNameChange = useElementMutatorCallback(
    editor,
    element,
    'varName'
  );

  const setDataColumns = useCallback(
    (columns: Column[]) => {
      const headerRow = element.children[1];
      const headerRowPath = findNodePath(editor, headerRow);
      if (!headerRowPath) {
        return;
      }
      const existingColumns: PowerTableHeader[] = headerRow.children.filter(
        (node) => !isText(node)
      );
      console.log({ columns });

      const maybeRemoveFirstText = () => {
        const firstHeaderRowPath = [...headerRowPath, 0];
        const firstHeaderRowChild = getNode(editor, firstHeaderRowPath);
        if (firstHeaderRowChild && isText(firstHeaderRowChild)) {
          deleteText(editor, { at: firstHeaderRowPath });
        }
        console.log({ editorChildren1: editor.children });
      };

      withoutNormalizing(editor, () => {
        // remove columns not present
        for (const existingColumn of existingColumns) {
          const matchingDataColumn = columns.find(
            (column) => column.name === existingColumn.name
          );
          if (!matchingDataColumn) {
            const columnPath = findNodePath(editor, existingColumn);
            if (columnPath) {
              deleteText(editor, { at: columnPath });
            }
          }
        }

        // add missing columns
        let nextColumnIndex = existingColumns.length;
        for (const column of columns) {
          maybeRemoveFirstText();

          const matchingExistingColumn = existingColumns.find(
            (existingColumn) => column.name === existingColumn.name
          );
          console.log({ columnName: column.name, matchingExistingColumn });
          if (!matchingExistingColumn) {
            const headerPath = [...headerRowPath, nextColumnIndex];
            const newHeader: PowerTableHeader = {
              id: nanoid(),
              type: ELEMENT_POWER_TH,
              cellType: column.type,
              name: column.name,
              children: [{ text: '' }],
            };
            console.log('inserting', { headerPath, newHeader });
            insertNodes(editor, newHeader, { at: headerPath });
            nextColumnIndex += 1;
            console.log({ editorChildren2: editor.children });
          }
        }
        console.log('1-------');
        console.log({ editorChildren: editor.children });
      });
      console.log('2-------');
      console.log({ editorChildren: editor.children });
    },
    [editor, element.children]
  );

  const onMoveColumn = useCallback(
    (_fromColumnIndex: number, _toColumnIndex: number) => {
      throw new Error('Not implemented!');
    },
    []
  );

  return {
    onDelete,
    onVariableNameChange,
    setDataColumns,
    onMoveColumn,
  };
};
