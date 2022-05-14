/* eslint-disable no-underscore-dangle */
import {
  ELEMENT_TD,
  ELEMENT_TH,
  PowerTableElement,
  TableCellElement,
  TableHeaderElement,
  TableHeaderRowElement,
  TableRowElement,
} from '@decipad/editor-types';
import { withPath } from '@decipad/editor-utils';
import { nanoid } from 'nanoid';
import { useCallback } from 'react';
import { Editor, Node, Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { getColumnName } from '../utils/getColumnName';

export interface TableActions {
  onDelete: () => void;
  onAddColumn: () => void;
  onRemoveColumn: (columnId: string) => void;
  onMoveColumn: (fromColumnIndex: number, toColumnIndex: number) => void;
}

export const usePowerTableActions = (
  editor: ReactEditor,
  element: PowerTableElement
): TableActions => {
  const onDelete = useCallback(() => {
    withPath(editor, element, (path) => {
      Transforms.delete(editor, { at: path });
    });
  }, [editor, element]);

  const onAddColumn = useCallback(() => {
    withPath(editor, element, (path) => {
      const headerRowPath = [...path, 1];
      const headerRowEntry = Editor.node(editor, headerRowPath);
      const headerRow = headerRowEntry[0] as TableHeaderRowElement;
      const columnCount = headerRow.children.length;

      const tableEntry = Editor.node(editor, path);
      const table = tableEntry[0] as TableRowElement;
      const [, , ...body] = table.children;
      const columnName = getColumnName(editor, path, columnCount + 1);
      Editor.withoutNormalizing(editor, () => {
        Transforms.insertNodes<TableHeaderElement>(
          editor,
          {
            id: nanoid(),
            type: ELEMENT_TH,
            cellType: { kind: 'string' },
            children: [{ text: columnName }],
          } as Node,
          {
            at: [...path, 1, columnCount],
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
          Editor.withoutNormalizing(editor, () => {
            const children = Array.from(Node.children(editor, path));
            children.forEach(([, childPath], childIndex) => {
              if (childIndex === 0) {
                // caption
                return;
              }
              const cellToDeletePath = [...childPath, columnIndex];
              Transforms.delete(editor, {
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
        Editor.withoutNormalizing(editor, () => {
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
            if (
              Editor.hasPath(editor, sourcePath) &&
              Editor.hasPath(editor, targetPath)
            ) {
              Transforms.moveNodes(editor, { at: sourcePath, to: targetPath });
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
