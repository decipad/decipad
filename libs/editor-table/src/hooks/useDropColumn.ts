import { DropTargetMonitor, useDrop } from 'react-dnd';
import { isExpanded } from '@udecode/plate';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';
import { MutableRefObject } from 'react';
import { getHoverColumnIndex } from '../utils/getHoverColumnIndex';
import { ColumnDndCollectedProps, DragColumnItem } from '../types';

interface UseDropColumnProps {
  rowRef: MutableRefObject<HTMLTableRowElement | null>;
  id: string;
  dropColumnIndex: number;
  setDropColumnIndex: (dropColumnIndex: number) => void;
}

// eslint-disable-next-line @typescript-eslint/explicit-module-boundary-types
export const useDropColumn = (
  editor: ReactEditor,
  { rowRef, id, dropColumnIndex, setDropColumnIndex }: UseDropColumnProps
) => {
  return useDrop<DragColumnItem, void, ColumnDndCollectedProps>({
    accept: 'column',
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
    hover(item: DragColumnItem, monitor: DropTargetMonitor) {
      const columnIndex = getHoverColumnIndex(item.id, monitor, rowRef, id);
      if (columnIndex >= 0) {
        if (dropColumnIndex !== columnIndex) {
          setDropColumnIndex(columnIndex);
        }
        if (isExpanded(editor.selection)) {
          ReactEditor.focus(editor);
          Transforms.collapse(editor);
        }
      }
    },
  });
};
