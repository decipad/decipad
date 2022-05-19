import { MyEditor, MyElement, PowerTableElement } from '@decipad/editor-types';
import { useCallback, useEffect, useState } from 'react';
import { DropTargetMonitor, useDrop } from 'react-dnd';
import { ReactEditor } from 'slate-react';
import {
  getHoverDirection,
  ColumnDndDirection,
  DragColumnItem,
} from '@decipad/editor-table';
import {
  findNodePath,
  getChildren,
  getStartPoint,
  hasNode,
  setSelection,
} from '@udecode/plate';
import { usePowerTableActions } from './powerTableActions';

interface CollectedProps {
  isOver: boolean;
  overDirection: ColumnDndDirection;
}

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const useDropColumn = (
  editor: MyEditor,
  table: PowerTableElement,
  column: MyElement
) => {
  const { onMoveColumn } = usePowerTableActions(editor, table);
  const [timer, setTimer] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(timer + 1);
    }, 500);

    return () => {
      clearInterval(interval);
    };
  }, [timer]);

  const findSwappableColumns = useCallback(
    (
      columnItem: DragColumnItem,
      monitor: DropTargetMonitor
    ): [number, number] | void => {
      const path = findNodePath(editor, table);
      if (path) {
        const children = getChildren([table, path]);
        const firstRow = children[1];
        if (firstRow) {
          const columns = getChildren(firstRow);
          const sourceColumnIndex = columns.findIndex(
            (col) => columnItem.id === col[0].id
          );
          const targetColumnIndex = columns.findIndex(
            (col) => column.id === col[0].id
          );
          if (sourceColumnIndex >= 0 && targetColumnIndex >= 0) {
            const direction = getHoverDirection(editor, monitor, column);
            const swappableColumns: [number, number] = [
              sourceColumnIndex,
              direction === 'right'
                ? Math.min(targetColumnIndex, columns.length - 1)
                : Math.max(targetColumnIndex - 1, 0),
            ];
            return swappableColumns;
          }
        }
      }
    },
    [column, editor, table]
  );

  return useDrop<DragColumnItem, void, CollectedProps>(
    {
      accept: 'column',
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        overDirection:
          (monitor.isOver() && getHoverDirection(editor, monitor, column)) ||
          undefined,
      }),
      hover: (columnItem, monitor) => {
        const columns = findSwappableColumns(columnItem, monitor);
        if (columns) {
          ReactEditor.focus(editor as ReactEditor);
          const tablePath = findNodePath(editor, table);
          if (tablePath) {
            const thPath = [...tablePath, 1, columns[1]];
            if (hasNode(editor, thPath)) {
              const newFocus = getStartPoint(editor, thPath);
              setSelection(editor, {
                focus: newFocus,
                anchor: newFocus,
              });
            }
          }
        }
      },
      drop: (columnItem, monitor) => {
        const columns = findSwappableColumns(columnItem, monitor);
        if (columns) {
          onMoveColumn(...columns);
        }
      },
    },
    [timer] // every 0.5 seconds this reavaluates
  );
};
