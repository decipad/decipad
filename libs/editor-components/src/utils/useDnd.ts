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
  useDragNode,
  UseDragNodeOptions,
  useDropNode,
  UseDropNodeOptions,
} from '@udecode/plate';
import { useState } from 'react';
import { DropTargetMonitor, XYCoord } from 'react-dnd';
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

export interface UseDndNodeOptions extends Pick<UseDropNodeOptions, 'nodeRef'> {
  element: MyElement;
  previewRef?: any;
}

// export const DRAG_ITEM_BLOCK = 'block';

const types: Record<
  ElementKind,
  {
    accept?: ElementKind[];
    horizontal?: boolean;
    vertical?: boolean;
  }
> = {
  ELEMENT_COLUMNS: {
    accept: [ELEMENT_VARIABLE_DEF],
  },
  // ELEMENT_VARIABLE_DEF: {
  //   accept: [ELEMENT_VARIABLE_DEF],
  //   horizontal: true,
  //   vertical: true,
  // },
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
}: UseDndNodeOptions) => {
  console.log(1);
  const { id, type } = element;

  const editor = useTEditorRef();

  // const path = ReactEditor.findPath(editor as ReactEditor, element);

  // const isInsideColumns = hasLayoutAncestor(editor, path);

  const [dropLine, setDropLine] = useState<DropLineDirection>('');

  console.log(1.1);
  const [{ isDragging }, dragRef, preview] = useDragNode(editor, {
    id,
    type,
    item: () => ({
      id,
      getPath: () => ReactEditor.findPath(editor as ReactEditor, element),
    }),
  });

  const [{ isOver }, drop] = useDropNode(editor, {
    accept: types[type]?.accept ?? elementKinds,
    id,
    nodeRef,
    dropLine,
    onChangeDropLine: setDropLine,
    hover(item: DragItemNode, monitor: DropTargetMonitor) {
      if (monitor.canDrop()) {
        onHoverNode({
          nodeRef,
          id,
          dropLine,
          onChangeDropLine: setDropLine,
          dragItem: item,
          monitor,
          foo: types[type] ?? { horizontal: false, vertical: true },
        });
      }
    },
    canDrop(item: DragItemNode, monitor: DropTargetMonitor) {
      return (types[type].accept ?? elementKinds).includes(
        monitor.getItemType() as ElementKind
      );

      //   const draggedPath = item.getPath();
      //   const previousEntry = getPreviousNode(editor, { at: draggedPath });
      //   const nextEntry = getNextNode(editor, { at: draggedPath });

      //   console.log(
      //     id,
      //     draggedPath,
      //     previousEntry,
      //     nextEntry,
      //     previousEntry && previousEntry[0].id === id,
      //     nextEntry && nextEntry[0].id === id
      //   );
      //   if (previousEntry && previousEntry[0].id === id) {
      //     return false;
      //   }

      //   if (nextEntry && nextEntry[0].id === id) {
      //     return false;
      //   }

      //   return true;
    },
  });
  console.log(2);

  if (previewRef) {
    drop(nodeRef);
    preview(previewRef);
  } else {
    preview(drop(nodeRef));
  }
  console.log(3);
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
  foo,
}: {
  dragItem: DragItemNode;
  monitor: DropTargetMonitor;
} & Pick<
  UseDropNodeOptions,
  'nodeRef' | 'onChangeDropLine' | 'id' | 'dropLine'
>) => {
  const direction = getHoverDirection({
    dragItem,
    monitor,
    nodeRef,
    id,
    foo,
  });
  const dropLineDir = getNewDirection(dropLine, direction);
  if (dropLineDir) {
    console.log({ dragItem, foo, direction, dropLineDir });
    onChangeDropLine(dropLineDir);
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
  horizontal: boolean;
  vertical: boolean;
}

/**
 * If dragging a node A over another node B:
 * get the direction of node A relative to node B.
 */
export const getHoverDirection = ({
  dragItem,
  id,
  monitor,
  nodeRef,
  horizontal,
  vertical,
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

  // if (hoverClientLeft < 0 && foo.horizontal) {
  //   return 'left';
  // }

  // if (hoverClientRigt < 20 && foo.horizontal) {
  //   return 'right';
  // }

  // Dragging downwards
  // if (dragId < hoverId && hoverClientY < hoverMiddleY) {
  if (hoverClientY < hoverMiddleY && foo.vertical) {
    return 'top';
  }

  // Dragging upwards
  // if (dragId > hoverId && hoverClientY > hoverMiddleY) {
  if (hoverClientY >= hoverMiddleY && foo.vertical) {
    return 'bottom';
  }
};

export const getNewDirection = (
  previousDir: string,
  dir?: string
): DropLineDirection | undefined => {
  if (!dir && previousDir) {
    return '';
  }

  if (dir === 'top' && previousDir !== 'top') {
    return 'top';
  }

  if (dir === 'bottom' && previousDir !== 'bottom') {
    return 'bottom';
  }

  // if (dir === 'left' && previousDir !== 'left') {
  //   return 'left';
  // }

  // if (dir === 'right' && previousDir !== 'right') {
  //   return 'right';
  // }
};
