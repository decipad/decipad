import { useDrop } from 'react-dnd';
import { ReactEditor } from 'slate-react';
import { ColumnDndCollectedProps, DragColumnItem } from '../types';

interface UseDropColumnProps {
  id: string;
  dropColumnIndex: number;
  setDropColumnIndex: (dropColumnIndex: number) => void;
}

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const useDropColumn = (
  _editor: ReactEditor,
  { id, dropColumnIndex, setDropColumnIndex }: UseDropColumnProps
) => {
  return useDrop<DragColumnItem, void, ColumnDndCollectedProps>({
    accept: 'th',
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
    drop: (column) => {
      console.log('DROPPED', column);
    },
    // hover(item: DragColumnItem, monitor: DropTargetMonitor) {},
  });
};
