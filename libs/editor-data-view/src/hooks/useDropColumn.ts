import { MyEditor, MyElement, DataViewElement } from '@decipad/editor-types';
import { useDrop } from 'react-dnd';
import {
  ColumnDndDirection,
  DragColumnItem,
  findSwappableColumns,
  getHoverDirection,
} from '@decipad/editor-table';
import { useDataViewActions } from './useDataViewActions';
import { ColumnType } from './useDragColumn';

interface CollectedProps {
  isOver: boolean;
  overDirection: ColumnDndDirection;
  isOverCurrent: boolean;
}

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const useDropColumn = (
  editor: MyEditor,
  table: DataViewElement,
  column: MyElement,
  columnType: ColumnType = 'TableColumn'
) => {
  const { onMoveColumn } = useDataViewActions(editor, table);

  const swapCtx = {
    editor,
    table,
    column,
  };

  return useDrop<DragColumnItem, void, CollectedProps>(
    {
      accept: columnType,
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        isOverCurrent: monitor.isOver({ shallow: true }),
        overDirection:
          (monitor.isOver() &&
            getHoverDirection(editor, { monitor, element: column })) ||
          undefined,
      }),
      drop: (columnItem, monitor) => {
        const columns = findSwappableColumns(swapCtx, columnItem, monitor);
        if (columns) {
          onMoveColumn(...columns);
        }
      },
    } // every 0.5 seconds this reavaluates
  );
};
