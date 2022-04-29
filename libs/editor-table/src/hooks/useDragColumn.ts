import { useDrag } from 'react-dnd';
import { TEditor } from '@udecode/plate';
import { ColumnDndCollectedProps, DragColumnItem } from '../types';

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const useDragColumn = (_editor: TEditor, id: string) => {
  return useDrag<DragColumnItem, void, ColumnDndCollectedProps>(
    () => ({
      type: 'column',
      item() {
        return { id };
      },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
      end: () => {
        // do nothing for now
      },
    }),
    []
  );
};
