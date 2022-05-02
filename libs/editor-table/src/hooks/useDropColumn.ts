import { Element } from '@decipad/editor-types';
import { useDrop } from 'react-dnd';
import { ReactEditor } from 'slate-react';
import { ColumnDndDirection, DragColumnItem } from '../types';
import { getHoverDirection } from '../utils/getHoverDirection';

interface CollectedProps {
  isOver: boolean;
  overDirection: ColumnDndDirection;
}

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const useDropColumn = (editor: ReactEditor, element: Element) => {
  return useDrop<DragColumnItem, void, CollectedProps>({
    accept: 'column',
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      overDirection: getHoverDirection(editor, monitor, element),
    }),
    drop: (column) => {
      // console.log('DROPPED', column);
    },
    // hover(item: DragColumnItem, monitor: DropTargetMonitor) {},
  });
};
