import {
  ElementKind,
  ELEMENT_VARIABLE_DEF,
  ELEMENT_COLUMNS,
  elementKinds,
  MyEditor,
  useTEditorRef,
  MyElement,
} from '@decipad/editor-types';
import { hasLayoutAncestor } from '@decipad/editor-utils';
import {
  collapseSelection,
  DragItemNode,
  focusEditor,
  getNextNode,
  getPreviousNode,
  isExpanded,
  onDropNode,
  useDragNode,
  UseDragNodeOptions,
  useDropNode,
  UseDropNodeOptions,
} from '@udecode/plate';
import { useState } from 'react';
import { DropTargetMonitor, useDrop, XYCoord } from 'react-dnd';
import { Path } from 'slate';
import { ReactEditor } from 'slate-react';

export declare type DropLineDirection =
  | ''
  | 'top'
  | 'bottom'
  | 'left'
  | 'right';
export declare type DropDirection =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | undefined;

export interface UseDndNodeOptions
  extends Pick<UseDropNodeOptions, 'nodeRef' | 'canDrop'> {
  element: MyElement;
  previewRef?: any;
}

// export const DRAG_ITEM_BLOCK = 'block';

interface Axis {
  horizontal?: boolean;
  vertical?: boolean;
}

const DEFAULT_AXIS: Axis = { horizontal: false, vertical: true };

const types: Record<
  ElementKind,
  {
    accept?: ElementKind[];
    axis?: Axis;
  }
> = {
  // [ELEMENT_COLUMNS]: {
  //   accept: [ELEMENT_VARIABLE_DEF],
  // },
  [ELEMENT_VARIABLE_DEF]: {
    axis: {
      horizontal: true,
      vertical: true,
    },
  },
};

/**
 * {@link useDragNode} and {@link useDropNode} hooks to drag and drop a node from the editor.
 * A default preview is used to show the node being dragged, which can be customized or removed.
 * Returns the drag ref and drop line direction.
 */
export const useDnd = ({
  element,
  nodeRef,
  previewRef = nodeRef,
  canDrop,
}: UseDndNodeOptions) => {
  const { id, type } = element;

  const editor = useTEditorRef();

  // const path = ReactEditor.findPath(editor as ReactEditor, element);

  // const isInsideColumns = hasLayoutAncestor(editor, path);

  const [dropLine, setDropLine] = useState<DropLineDirection>('');

  const [{ isDragging }, dragRef, preview] = useDragNode(editor, {
    id,
    type,
    item: () => ({
      id,
      getPath: () => ReactEditor.findPath(editor as ReactEditor, element),
    }),
  });

  const [{ isOver }, drop] = useDrop<
    DragItemNode,
    unknown,
    { isOver: boolean }
  >({
    accept: types[type]?.accept ?? elementKinds,
    drop: (dragItem, monitor) => {
      onDropNode(editor, { nodeRef, id, dragItem, monitor });
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
    hover: (item: DragItemNode, monitor: DropTargetMonitor) => {
      if (monitor.canDrop()) {
        onHoverNode({
          nodeRef,
          id,
          dropLine,
          onChangeDropLine: setDropLine,
          dragItem: item,
          monitor,
          axis: types[type]?.axis ?? DEFAULT_AXIS,
        });
      }
    },
    canDrop: (item: DragItemNode, monitor: DropTargetMonitor) => {
      return canDrop?.(item, monitor) ?? true;
    },
  });

  if (previewRef) {
    drop(nodeRef);
    preview(previewRef);
  } else {
    preview(drop(nodeRef));
  }

  // TODO: do I need this crap?
  if (!isOver && dropLine) {
    setDropLine('');
  }

  return {
    isDragging,
    isOver,
    dropLine,
    dragRef,
  };
};

const onHoverNode = ({
  dragItem,
  monitor,
  nodeRef,
  onChangeDropLine,
  dropLine,
  id,
  axis,
}: {
  dragItem: DragItemNode;
  monitor: DropTargetMonitor;
  axis: Axis;
} & Pick<
  UseDropNodeOptions,
  'nodeRef' | 'onChangeDropLine' | 'id' | 'dropLine'
>) => {
  const direction = getDirection({
    dragItem,
    monitor,
    nodeRef,
    id,
    axis,
  });

  if (!direction && dropLine) {
    onChangeDropLine('');
  }

  if (direction && direction !== dropLine) {
    onChangeDropLine(direction);
  }
};

export interface GetHoverDirectionOptions {
  dragItem: DragItemNode;

  monitor: DropTargetMonitor;

  /** The node ref of the node being dragged. */
  nodeRef: any;

  /** Hovering node id. */
  id: string;

  /** Posssible directions. */
  axis: Axis;
}

/**
 * If dragging a node A over another node B:
 * get the direction of node A relative to node B.
 */
export const getDirection = ({
  dragItem,
  id,
  monitor,
  nodeRef,
  axis,
}: GetHoverDirectionOptions): DropDirection => {
  if (!nodeRef.current) return;

  const dragId = dragItem.id;

  // Don't replace items with themselves
  if (dragId === id) return;

  // Determine rectangle on screen
  const hoverBoundingRect = nodeRef.current?.getBoundingClientRect();

  // Get vertical middle
  const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

  // Determine mouse position
  const clientOffset = monitor.getClientOffset();
  if (!clientOffset) return;

  // Get pixels to the top
  const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;
  const hoverClientLeft = (clientOffset as XYCoord).x - hoverBoundingRect.left;
  const hoverClientRigt = hoverBoundingRect.right - (clientOffset as XYCoord).x;

  // Only perform the move when the mouse has crossed half of the items height
  // When dragging downwards, only move when the cursor is below 50%
  // When dragging upwards, only move when the cursor is above 50%

  console.log({ axis });
  if (axis.horizontal && hoverClientLeft < 0) {
    return 'left';
  }

  if (axis.horizontal && hoverClientRigt < 20) {
    return 'right';
  }

  // Dragging downwards
  // if (dragId < hoverId && hoverClientY < hoverMiddleY) {
  if (axis.vertical && hoverClientY < hoverMiddleY) {
    return 'top';
  }

  // Dragging upwards
  // if (dragId > hoverId && hoverClientY > hoverMiddleY) {
  if (axis.vertical && hoverClientY >= hoverMiddleY) {
    return 'bottom';
  }

  return undefined;
};

// export const getNewDirection = (
//   previousDir: string,
//   dir?: string
// ): DropLineDirection => {
//   if (!dir && previousDir) {
//     return '';
//   }

//   if (dir === 'left' && previousDir !== 'left') {
//     return 'left';
//   }

//   if (dir === 'right' && previousDir !== 'right') {
//     return 'right';
//   }

//   if (dir === 'top' && previousDir !== 'top') {
//     return 'top';
//   }

//   if (dir === 'bottom' && previousDir !== 'bottom') {
//     return 'bottom';
//   }

//   return '';
// };
