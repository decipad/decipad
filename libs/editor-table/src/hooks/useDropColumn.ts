import { DropTargetMonitor, useDrop } from 'react-dnd';
import { findNode, isExpanded } from '@udecode/plate';
import { Path, Transforms } from 'slate';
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
    drop: (dragItem: DragColumnItem, monitor: DropTargetMonitor) => {
      console.log('DROP');
      const direction = getHoverDirection(dragItem.id, monitor, thRef, id);
      if (!direction) return;

      const dragEntry = findNode(editor, {
        at: [],
        match: { id: dragItem.id },
      });
      if (!dragEntry) return;
      const [, dragPath] = dragEntry;

      ReactEditor.focus(editor);

      let dropPath: Path | undefined;
      if (direction === 'right') {
        dropPath = findNode(editor, { at: [], match: { id } })?.[1];
        if (!dropPath) return;

        if (Path.equals(dragPath, Path.next(dropPath))) return;
      }

      if (direction === 'left') {
        const nodePath = findNode(editor, { at: [], match: { id } })?.[1];

        if (!nodePath) return;
        dropPath = [
          ...nodePath.slice(0, -1),
          nodePath[nodePath.length - 1] - 1,
        ];

        if (Path.equals(dragPath, dropPath)) return;
      }

      if (direction && dropPath) {
        const before =
          Path.isBefore(dragPath, dropPath) &&
          Path.isSibling(dragPath, dropPath);
        const to = before ? dropPath : Path.next(dropPath);

        Transforms.moveNodes(editor, {
          at: dragPath,
          to,
        });
      }
    },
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
