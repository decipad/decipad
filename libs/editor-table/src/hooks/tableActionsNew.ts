/* eslint-disable no-underscore-dangle */
import {
  ELEMENT_TD,
  ELEMENT_TH,
  ELEMENT_TR,
  MyEditor,
  MyValue,
  TableCellElement,
  TableCellType,
  TableElement,
  TableHeaderElement,
  TableHeaderRowElement,
  TableRowElement,
} from '@decipad/editor-types';
import { insertNodes, usePathMutatorCallback } from '@decipad/editor-utils';
import { nanoid } from 'nanoid';
import { useCallback } from 'react';
import {
  findNodePath,
  getNodeChildren,
  getNodeEntry,
  hasNode,
  InsertNodesOptions,
  insertText,
  moveNodes,
  removeNodes,
  setNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { Path } from 'slate';
import { useComputer } from '@decipad/react-contexts';
import { getColumnName } from '../utils';
import { changeColumnType } from '../utils/changeColumnType';

export interface TableActions {
  onDelete: () => void;
  onChangeColumnName: (columnIndex: number, newColumnName: string) => void;
  onChangeColumnType: (
    columnIndex: number,
    newColumnType: TableCellType
  ) => void;
  onSetCollapsed: (collapsed: boolean) => void;
  onSetHideFormulas: (isHidden: boolean) => void;
  onChangeColumnAggregation: (
    columnIndex: number,
    newColumnAggregation: string | undefined
  ) => void;
  onAddColumn: () => void;
  onRemoveColumn: (columnId: string) => void;
  onAddRow: () => void;
  onRemoveRow: (rowIndex: string) => void;
  onMoveColumn: (fromColumnIndex: number, toColumnIndex: number) => void;
  onSaveIcon: (icon: unknown) => void;
  onSaveColor: (color: unknown) => void;
}

export const addColumn = (
  editor: MyEditor,
  {
    tablePath,
    cellType = { kind: 'anything' },
  }: {
    tablePath: Path;
    cellType?: TableCellType;
  }
) => {
  const headerRowPath = [...tablePath, 1];
  const headerRowEntry = getNodeEntry<TableHeaderRowElement>(
    editor,
    headerRowPath
  );
  const headerRow = headerRowEntry[0];
  const columnCount = headerRow.children.length;

  const tableEntry = getNodeEntry<TableRowElement>(editor, tablePath);
  const table = tableEntry[0];
  const [, , ...body] = table.children;
  const columnName = getColumnName(editor, tablePath, columnCount + 1);
  withoutNormalizing(editor, () => {
    insertNodes<TableHeaderElement>(
      editor,
      {
        id: nanoid(),
        type: ELEMENT_TH,
        cellType,
        children: [{ text: columnName }],
      },
      {
        at: [...tablePath, 1, columnCount],
      }
    );

    body.forEach((_row, rowIndex) => {
      insertNodes<TableCellElement>(
        editor,
        {
          id: nanoid(),
          type: ELEMENT_TD,
          children: [{ text: '' }],
        },
        {
          at: [...tablePath, rowIndex + 2, columnCount],
        }
      );
    });
  });
};

export const addRow = (
  editor: MyEditor,
  tablePath: Path,
  options?: InsertNodesOptions<MyValue>
) => {
  const headerRowPath = [...tablePath, 1];
  const [table] = getNodeEntry(editor, tablePath);
  const elementCount = (table as TableElement).children.length;
  const headerRowEntry = getNodeEntry(editor, headerRowPath);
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
  // @ts-ignore
  insertNodes<TableRowElement>(editor, newRow, {
    at: [...tablePath, elementCount],
    ...options,
  });
};

export const addRowFromCell = (
  editor: MyEditor,
  {
    cellElement,
    offset = 0,
  }: { cellElement: TableCellElement; offset?: number }
) => {
  const cellPath = findNodePath(editor, cellElement);
  if (!cellPath) return;

  const rowPath = cellPath.slice(0, cellPath.length - 1);
  const rowIndex = rowPath[rowPath.length - 1];
  const tablePath = rowPath.slice(0, rowPath.length - 1);

  addRow(editor, tablePath, {
    at: [...tablePath, rowIndex + offset],
    select: true,
  });
};

export const useTableActions = (editor: MyEditor, path: Path): TableActions => {
  const onDelete = useCallback(() => {
    withoutNormalizing(editor, () => {
      removeNodes(editor, { at: path });
    });
  }, [editor, path]);

  const onChangeColumnName = useCallback(
    (columnIndex: number, newColumnName: string) => {
      const columnHeaderPath = [...path, 1, columnIndex];
      if (hasNode(editor, columnHeaderPath)) {
        insertText(editor, newColumnName, {
          at: path,
        });
      }
    },
    [editor, path]
  );

  const computer = useComputer();
  const onChangeColumnType = useCallback(
    (columnIndex: number, cellType: TableCellType) => {
      withoutNormalizing(editor, () => {
        changeColumnType(editor, path, cellType, columnIndex, computer);
      });
    },
    [editor, computer, path]
  );

  const onChangeColumnAggregation = useCallback(
    (columnIndex: number, aggregation: string | undefined) => {
      const columnHeaderPath = [...path, 1, columnIndex];
      if (hasNode(editor, columnHeaderPath)) {
        withoutNormalizing(editor, () => {
          setNodes<TableHeaderElement>(
            editor,
            { aggregation },
            {
              at: columnHeaderPath,
            }
          );
        });
      }
    },
    [editor, path]
  );

  const onAddColumn = useCallback(() => {
    withoutNormalizing(editor, () => {
      addColumn(editor, {
        tablePath: path,
      });
    });
  }, [editor, path]);

  const onSetCollapsed = usePathMutatorCallback(editor, path, 'isCollapsed');

  const onSetHideFormulas = usePathMutatorCallback(
    editor,
    path,
    'hideFormulas'
  );

  const onSaveIcon = usePathMutatorCallback(editor, path, 'icon');
  const onSaveColor = usePathMutatorCallback(editor, path, 'color');

  const onRemoveColumn = useCallback(
    (columnHeaderId: string) => {
      const headerRowPath = [...path, 1];

      const columns = Array.from(getNodeChildren(editor, headerRowPath));
      const columnIndex = columns.findIndex(
        ([column]) => (column as unknown as Element).id === columnHeaderId
      );

      if (columnIndex >= 0) {
        withoutNormalizing(editor, () => {
          const children = Array.from(getNodeChildren(editor, path));
          children.forEach(([, childPath], childIndex) => {
            if (childIndex === 0) {
              // caption
              return;
            }
            const cellToDeletePath = [...childPath, columnIndex];
            removeNodes(editor, {
              at: cellToDeletePath,
            });
          });
        });
      }
    },
    [editor, path]
  );

  const onAddRow = useCallback(() => {
    withoutNormalizing(editor, () => {
      addRow(editor, path);
    });
  }, [editor, path]);

  const onRemoveRow = useCallback(
    (id: string) => {
      const [table] = getNodeEntry(editor, path);
      const rows = (table as TableElement).children;
      const rowIndex = rows.findIndex((row) => row.id === id);
      const rowPath = [...path, rowIndex];
      if (hasNode(editor, rowPath)) {
        withoutNormalizing(editor, () => {
          removeNodes(editor, { at: rowPath });
        });
      }
    },
    [editor, path]
  );

  const onMoveColumn = useCallback(
    (fromIndex: number, toIndex: number) => {
      withoutNormalizing(editor, () => {
        let childIndex = -1;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        for (const _row of getNodeChildren(editor, path)) {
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
    },
    [editor, path]
  );

  return {
    onDelete,
    onChangeColumnName,
    onChangeColumnType,
    onChangeColumnAggregation,
    onAddColumn,
    onRemoveColumn,
    onAddRow,
    onRemoveRow,
    onMoveColumn,
    onSetCollapsed,
    onSetHideFormulas,
    onSaveIcon,
    onSaveColor,
  };
};
