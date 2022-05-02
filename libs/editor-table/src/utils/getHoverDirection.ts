import { Element } from '@decipad/editor-types';
import { DropTargetMonitor, XYCoord } from 'react-dnd';
import { ReactEditor } from 'slate-react';
import { ColumnDndDirection } from '../types';

/**
 * If dragging a block A over another block B:
 * get the direction of block A relative to block B.
 */
export const getHoverDirection = (
  editor: ReactEditor,
  monitor: DropTargetMonitor,
  element: Element
): ColumnDndDirection => {
  let node: HTMLElement;
  try {
    node = ReactEditor.toDOMNode(editor, element);
  } catch (err) {
    return undefined;
  }

  // Determine rectangle on screen
  const hoverBoundingRect = node.getBoundingClientRect();

  // Get vertical middle
  const hoverMiddleX = (hoverBoundingRect.right - hoverBoundingRect.left) / 2;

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
