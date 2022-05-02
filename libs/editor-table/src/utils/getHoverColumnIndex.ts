import { MutableRefObject } from 'react';
import { DropTargetMonitor, XYCoord } from 'react-dnd';

/**
 * If dragging a block A over another block B:
 * get the direction of block A relative to block B.
 */
export const getHoverColumnIndex = (
  dragItemId: string,
  monitor: DropTargetMonitor,
  ref: MutableRefObject<HTMLElement | null>,
  hoverId: string
): number => {
  if (!ref.current || dragItemId === hoverId) return -1;

  const clientOffset = monitor.getClientOffset();
  if (!clientOffset) return -1;

  let childIndex = -1;
  for (const child of ref.current.children) {
    childIndex += 1;
    const hoverBoundingRect = child.getBoundingClientRect();
    console.log('hoverBoundingRect', hoverBoundingRect);
    const hoverMiddleX = (hoverBoundingRect.left - hoverBoundingRect.right) / 2;
    const hoverClientX = (clientOffset as XYCoord).x - hoverBoundingRect.left;
    if (hoverClientX < hoverMiddleX) {
      return childIndex;
    }
    if (hoverClientX >= hoverMiddleX) {
      // TODO: check whether we're past the column
      return childIndex + 1;
    }
  }

  return -1;
};
