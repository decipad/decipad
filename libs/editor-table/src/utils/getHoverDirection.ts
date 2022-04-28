import { MutableRefObject } from 'react';
import { DropTargetMonitor, XYCoord } from 'react-dnd';
import { ColumnDndDirection } from '../types';

/**
 * If dragging a block A over another block B:
 * get the direction of block A relative to block B.
 */
export const getHoverDirection = (
  dragItemId: string,
  monitor: DropTargetMonitor,
  ref: MutableRefObject<HTMLElement | null>,
  hoverId: string
): ColumnDndDirection => {
  if (!ref.current) return undefined;

  // Don't replace items with themselves
  if (dragItemId === hoverId) return undefined;

  // Determine rectangle on screen
  const hoverBoundingRect = ref.current.getBoundingClientRect();

  // Get vertical middle
  const hoverMiddleX = (hoverBoundingRect.left - hoverBoundingRect.right) / 2;

  // Determine mouse position
  const clientOffset = monitor.getClientOffset();
  if (!clientOffset) return;

  // Get pixels to the top
  const hoverClientX = (clientOffset as XYCoord).x - hoverBoundingRect.left;

  // Only perform the move when the mouse has crossed half of the items height
  // When dragging downwards, only move when the cursor is below 50%
  // When dragging upwards, only move when the cursor is above 50%

  // Dragging downwards
  // if (dragId < hoverId && hoverClientY < hoverMiddleY) {
  if (hoverClientX < hoverMiddleX) {
    return 'left';
  }

  // Dragging upwards
  // if (dragId > hoverId && hoverClientY > hoverMiddleY) {
  if (hoverClientX >= hoverMiddleX) {
    return 'right';
  }

  return undefined;
};
