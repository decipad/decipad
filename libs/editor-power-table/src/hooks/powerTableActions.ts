/* eslint-disable no-underscore-dangle */
import {
  ELEMENT_TABLE,
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  MyEditor,
  PowerTableElement,
} from '@decipad/editor-types';
import { assertElementType, withPath } from '@decipad/editor-utils';
import { getColumnName } from '@decipad/editor-table';
import { useCallback } from 'react';
import { Node } from 'slate';
import {
  deleteText,
  getChildren,
  getNode,
  getNodeEntry,
  hasNode,
  insertNodes,
  moveNodes,
  withoutNormalizing,
} from '@udecode/plate';

export interface TableActions {
  onDelete: () => void;
  onAddColumn: () => void;
  onRemoveColumn: (columnId: string) => void;
  onMoveColumn: (fromColumnIndex: number, toColumnIndex: number) => void;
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

  const onAddColumn = useCallback(() => {
    withPath(editor, element, (path) => {
      const headerRowPath = [...path, 1];
      const headerRow = getNode(editor, headerRowPath);
      if (!headerRow) {
        return;
      }
      assertElementType(headerRow, ELEMENT_TR);
      const columnCount = headerRow.children.length;

      const table = getNodeEntry(editor, path);
      if (!table) {
        return;
      }
      assertElementType(table[0], ELEMENT_TABLE);
      const [, , ...body] = getChildren(table);
      const columnName = getColumnName(editor, path, columnCount + 1);
      withoutNormalizing(editor, () => {
        insertNodes(
          editor,
          {
            type: ELEMENT_TH,
            cellType: { kind: 'string' },
            children: [{ text: columnName }],
          },
          {
            at: [...path, 1, columnCount],
          }
        );

        body.forEach((_row, rowIndex) => {
          insertNodes(
            editor,
            {
              type: ELEMENT_TD,
              cellType: { kind: 'string' },
              children: [{ text: '' }],
            },
            {
              at: [...path, rowIndex + 2, columnCount],
            }
          );
        });
      });
    });
  }, [editor, element]);

  const onRemoveColumn = useCallback(
    (columnHeaderId: string) => {
      withPath(editor, element, (path) => {
        const headerRowPath = [...path, 1];

        const columns = Array.from(Node.children(editor, headerRowPath));
        const columnIndex = columns.findIndex(
          ([column]) => (column as unknown as Element).id === columnHeaderId
        );

        if (columnIndex >= 0) {
          withoutNormalizing(editor, () => {
            const children = Array.from(Node.children(editor, path));
            children.forEach(([, childPath], childIndex) => {
              if (childIndex === 0) {
                // caption
                return;
              }
              const cellToDeletePath = [...childPath, columnIndex];
              deleteText(editor, {
                at: cellToDeletePath,
              });
            });
          });
        }
      });
    },
    [editor, element]
  );

  const onMoveColumn = useCallback(
    (fromIndex: number, toIndex: number) => {
      withPath(editor, element, (path) => {
        withoutNormalizing(editor, () => {
          let childIndex = -1;
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          for (const _row of Node.children(editor, path)) {
            childIndex += 1;
            if (childIndex < 1) {
              // skip caption element
              continue;
            }
            const sourcePath = [...path, childIndex, fromIndex];
            const targetPath = [...path, childIndex, toIndex];
            if (hasNode(editor, sourcePath) && hasNode(editor, targetPath)) {
              moveNodes(editor, { at: sourcePath, to: targetPath });
            }
          }
        });
      });
    },
    [editor, element]
  );

  return {
    onDelete,
    onAddColumn,
    onRemoveColumn,
    onMoveColumn,
  };
};
