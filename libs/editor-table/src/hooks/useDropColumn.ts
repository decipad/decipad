import { DropTargetMonitor, useDrop } from 'react-dnd';
import { isExpanded } from '@udecode/plate';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { MutableRefObject } from 'react';
import { getHoverDirection } from '../utils/getHoverDirection';
import { getNewDirection } from '../utils/getNewDirection';
import {
  ColumnDndCollectedProps,
  ColumnDndDirection,
  DragColumnItem,
} from '../types';

interface UseDropColumnProps {
  thRef: MutableRefObject<HTMLElement | null>;
  id: string;
  dropLine: ColumnDndDirection;
  setDropLine: (dir: ColumnDndDirection) => void;
}

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const useDropColumn = (
  editor: ReactEditor,
  { thRef, id, dropLine, setDropLine }: UseDropColumnProps
) => {
  return useDrop<DragColumnItem, void, ColumnDndCollectedProps>({
    accept: 'column',
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
    hover(item: DragColumnItem, monitor: DropTargetMonitor) {
      const direction = getHoverDirection(item.id, monitor, thRef, id);
      const dropLineDir = getNewDirection(dropLine, direction);
      if (dropLineDir) setDropLine(dropLineDir);

      if (direction && isExpanded(editor.selection)) {
        ReactEditor.focus(editor);
        Transforms.collapse(editor);
      }
    },
  });
};
