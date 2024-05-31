import React, {
  forwardRef,
  useImperativeHandle,
  useReducer,
  useRef,
} from 'react';
import type { MyEditor, MyNode } from '@decipad/editor-types';
import {
  COLUMN_KINDS,
  ELEMENT_COLUMNS,
  createMyPluginFactory,
  elementKinds,
  useMyEditorRef,
} from '@decipad/editor-types';
import {
  findNode,
  getNode,
  getNodeChildren,
  getParentNode,
  isElement,
  moveNodes,
  toDOMNode,
  withoutNormalizing,
} from '@udecode/plate-common';
import { Path } from 'slate';
import { partition } from 'lodash';
import type { DropTargetMonitor } from 'react-dnd';
import { useDragDropManager, useDrop } from 'react-dnd';
import type { DragItemNode } from '@decipad/editor-components';
import { defaultMoveNode } from '@decipad/editor-components';
import { hasLayoutAncestor, wrapIntoColumns } from '@decipad/editor-utils';

const blockGap = 24;
const columnGap = 52;
const verticalDropLineThreshold = 30;

type BaseDropLine = {
  type: 'horizontal' | 'vertical';
  id: string;
  path: Path;
  direction: 'before' | 'after';
  mainAxis: number;
  crossAxis: null | {
    start: number;
    end: number;
  };
};

type HorizontalDropLine = BaseDropLine & {
  type: 'horizontal';
  crossAxis: null;
};

type VerticalDropLine = BaseDropLine & {
  type: 'vertical';
  crossAxis: object;
};

type DropLine = HorizontalDropLine | VerticalDropLine;

const getNodeDropLinePositions = (
  editor: MyEditor,
  node: MyNode,
  path: Path
): null | {
  top: number;
  bottom: number;
  left: number;
  right: number;
} => {
  const nodeIsColumns = isElement(node) && node.type === ELEMENT_COLUMNS;

  const domNode = toDOMNode(editor, node);
  if (!domNode) return null;

  const { top, bottom, left, right } = domNode.getBoundingClientRect();
  const computedStyle = window.getComputedStyle(domNode);

  const parentNode: MyNode | undefined = getParentNode(editor, path)?.[0];
  const parentIsColumns = parentNode?.type === ELEMENT_COLUMNS;

  /**
   * If the parent is a columns element, use the bottom of the columns element
   * to ensure that all columns' drop lines end at the same point.
   */
  const columnsBottom: number = (() => {
    if (!parentIsColumns) return 0;
    const parentDomNode = toDOMNode(editor, parentNode);
    if (!parentDomNode) return 0;
    return parentDomNode.getBoundingClientRect().bottom;
  })();

  /**
   * For most elements, vertical spacing is achieved through padding-top on the
   * element DOM node. Column elements work differently; their spacing comes
   * from the padding-top on their children.
   */
  const paddingTop = nodeIsColumns
    ? (() => {
        const firstChildNode = node.children[0];
        const firstChildDOMNode = toDOMNode(editor, firstChildNode);
        if (!firstChildDOMNode) return 0;
        const firstChildComputedStyles =
          window.getComputedStyle(firstChildDOMNode);
        return parseFloat(firstChildComputedStyles.paddingTop);
      })()
    : parseFloat(computedStyle.paddingTop);

  return {
    top: top + paddingTop / 2,
    bottom: (parentIsColumns ? columnsBottom : bottom) + blockGap / 2,
    left: left - parseFloat(computedStyle.marginLeft) - columnGap / 2,
    right: right + columnGap / 2,
  };
};

interface GetDropLinesOptions {
  allowColumns?: boolean;
  excludeIds?: string[];
}

const getDropLines = (
  editor: MyEditor,
  { allowColumns = true, excludeIds = [] }: GetDropLinesOptions = {}
): DropLine[] => {
  const editorChildren = Array.from(getNodeChildren(editor, []));

  const horizontalDropLines: HorizontalDropLine[] = editorChildren.flatMap(
    ([node, path]) => {
      if (excludeIds.includes(node.id)) return [];

      const positions = getNodeDropLinePositions(editor, node, path);
      if (!positions) return [];

      const { top, bottom } = positions;

      const topDropLine: DropLine = {
        type: 'horizontal',
        id: node.id,
        path,
        direction: 'before',
        mainAxis: top,
        crossAxis: null,
      };

      const bottomDropLine: DropLine = {
        type: 'horizontal',
        id: node.id,
        path,
        direction: 'after',
        mainAxis: bottom,
        crossAxis: null,
      };

      return [topDropLine, bottomDropLine];
    }
  );

  type PartialVerticalDropLine = Pick<
    VerticalDropLine,
    'type' | 'id' | 'path' | 'direction'
  >;

  const partialVerticalDropLines: PartialVerticalDropLine[] = allowColumns
    ? editorChildren.flatMap(([node, path]) => {
        if (excludeIds.includes(node.id)) return [];

        /**
         * If the node is a group of columns, we want to return drop lines
         * to the left and right of each column.
         */
        if (node.type === ELEMENT_COLUMNS) {
          const nodeChildren = Array.from(getNodeChildren(editor, path));

          return nodeChildren.flatMap(([childNode, childPath]) =>
            (['before', 'after'] as const).map((direction) => ({
              type: 'vertical',
              id: childNode.id,
              path: childPath,
              direction,
            }))
          );
        }

        /**
         * Otherwise, if the node can form part of a column, return a drop line
         * either side of it.
         */
        if (COLUMN_KINDS.includes(node.type)) {
          return (['before', 'after'] as const).map((direction) => ({
            type: 'vertical',
            id: node.id,
            path,
            direction,
          }));
        }

        return [];
      })
    : [];

  const verticalDropLines: VerticalDropLine[] =
    partialVerticalDropLines.flatMap((partialDropLine) => {
      const { path, direction } = partialDropLine;

      const node = getNode(editor, path);
      if (!node) return [];
      const positions = getNodeDropLinePositions(editor, node, path);
      if (!positions) return [];
      const { left, right, top, bottom } = positions;

      return [
        {
          ...partialDropLine,
          mainAxis: direction === 'before' ? left : right,
          crossAxis: { start: top, end: bottom },
        },
      ];
    });

  return [...horizontalDropLines, ...verticalDropLines];
};

const getNearestDropLineDiamond = (
  dropLines: DropLine[],
  referencePosition: { x: number; y: number }
): DropLine | null => {
  const getDropLineDistance = ({
    type,
    mainAxis,
    crossAxis,
  }: DropLine): number | null => {
    const [referenceMainAxis, referenceCrossAxis] =
      type === 'vertical'
        ? [referencePosition.x, referencePosition.y]
        : [referencePosition.y, referencePosition.x];

    const inBounds =
      !crossAxis ||
      (referenceCrossAxis > crossAxis.start &&
        referenceCrossAxis < crossAxis.end);

    if (!inBounds) return null;

    return Math.abs(mainAxis - referenceMainAxis);
  };

  const nearestDropLine: [DropLine, number] | null = dropLines.reduce(
    (nearest, dropLine) => {
      const distance = getDropLineDistance(dropLine);
      if (distance === null) return nearest;

      if (!nearest || distance < nearest[1]) {
        return [dropLine, distance];
      }

      return nearest;
    },
    null as [DropLine, number] | null
  );

  return nearestDropLine && nearestDropLine[0];
};

const getNearestDropLineRectangle = (
  dropLines: DropLine[],
  referencePosition: { x: number; y: number }
): DropLine | null => {
  const getDropLineDistance = ({
    type,
    mainAxis,
    crossAxis,
  }: DropLine): number | null => {
    const [referenceMainAxis, referenceCrossAxis] =
      type === 'vertical'
        ? [referencePosition.x, referencePosition.y]
        : [referencePosition.y, referencePosition.x];

    const inBounds =
      !crossAxis ||
      (referenceCrossAxis > crossAxis.start &&
        referenceCrossAxis < crossAxis.end);

    if (!inBounds) return null;

    return Math.abs(mainAxis - referenceMainAxis);
  };

  const [verticalDropLines, horizontalDropLines] = partition(
    dropLines,
    (dropLine) => dropLine.type === 'vertical'
  );

  /**
   * If any vertical drop line is within verticalDropLineThreshold pixels,
   * return the first such drop line.
   */
  const nearestVerticalDropLine = verticalDropLines.find((dropLine) => {
    const distance = getDropLineDistance(dropLine);
    return distance !== null && distance < verticalDropLineThreshold;
  });

  if (nearestVerticalDropLine) return nearestVerticalDropLine;

  // Return the nearest horizontal drop line
  const nearestHorizontalDropLine: [DropLine, number] | null =
    horizontalDropLines.reduce((nearest, dropLine) => {
      const distance = getDropLineDistance(dropLine);
      if (distance === null) return nearest;

      if (!nearest || distance < nearest[1]) {
        return [dropLine, distance];
      }

      return nearest;
    }, null as [DropLine, number] | null);

  return nearestHorizontalDropLine && nearestHorizontalDropLine[0];
};

const DebugHorizontalDropLine = ({
  mainAxis,
  opacity,
}: HorizontalDropLine & { opacity?: number }) => {
  return (
    <div
      style={{
        position: 'fixed',
        top: mainAxis,
        left: 0,
        width: window.innerWidth,
        height: 2,
        backgroundColor: 'red',
        pointerEvents: 'none',
        zIndex: 1000,
        opacity,
      }}
    />
  );
};

const DebugVerticalDropLine = ({
  mainAxis,
  crossAxis,
  opacity,
}: VerticalDropLine & { opacity?: number }) => {
  return (
    <div
      style={{
        position: 'fixed',
        top: crossAxis.start,
        left: mainAxis,
        width: 2,
        height: crossAxis.end - crossAxis.start,
        backgroundColor: 'red',
        pointerEvents: 'none',
        zIndex: 1000,
        opacity,
      }}
    />
  );
};

type DragDropManager = ReturnType<typeof useDragDropManager>;
type DragDropMonitor = ReturnType<DragDropManager['getMonitor']>;

const getDraggingIds = (item: DragItemNode): string[] => {
  // Ignore selectedIds unless it includes the dragged node
  if (item.selectedIds.has(item.id)) return Array.from(item.selectedIds);

  return [item.id];
};

let getNearestStrategy: 'diamond' | 'rectangle' = 'rectangle';

const getDropLineForMonitor = (
  editor: MyEditor,
  monitor: DragDropMonitor | DropTargetMonitor
) => {
  const item = monitor.getItem() as DragItemNode | null;
  // In case a different kind of item is being dragged
  if (!item || !('type' in item) || !('selectedIds' in item)) return null;

  // Prevent multiple selected nodes from being dragged into a column
  const allowColumns =
    COLUMN_KINDS.includes(item.type) && item.selectedIds.size <= 1;

  // Do not show drop lines for dragged nodes
  const excludeIds = getDraggingIds(item);

  const dropLines = getDropLines(editor, { allowColumns, excludeIds });

  const mousePosition = monitor.getClientOffset();
  if (!mousePosition) return null;

  const getNearestDropLine =
    getNearestStrategy === 'diamond'
      ? getNearestDropLineDiamond
      : getNearestDropLineRectangle;

  return getNearestDropLine(dropLines, mousePosition);
};

const onDropNode = (
  editor: MyEditor,
  item: DragItemNode,
  monitor: DropTargetMonitor
) => {
  const dropLine = getDropLineForMonitor(editor, monitor);
  if (!dropLine) return;

  if (dropLine.type === 'vertical') {
    withoutNormalizing(editor, () => {
      const dragPath = findNode(editor, {
        at: [],
        match: { id: item.id },
      })?.[1];

      let dropPath: Path = [];

      const alreadyInColumn = hasLayoutAncestor(editor, dropLine.path);

      if (alreadyInColumn) {
        if (dropLine.direction === 'before') {
          dropPath = dropLine.path;
        } else {
          dropPath = Path.next(dropLine.path);
        }
      } else {
        dropPath = [...dropLine.path, dropLine.direction === 'before' ? 0 : 1];
        wrapIntoColumns(editor, dropLine.path);
      }

      moveNodes(editor, { at: dragPath, to: dropPath });
    });
    return;
  }

  defaultMoveNode(
    editor,
    item,
    dropLine.id,
    (
      {
        before: 'top',
        after: 'bottom',
      } as const
    )[dropLine.direction]
  );
};

interface DropLineOverlayRef {
  update: () => void;
}

const DropLineOverlay = forwardRef<DropLineOverlayRef>((_props, ref) => {
  const editor = useMyEditorRef();
  const dragDropManager = useDragDropManager();
  const monitor = dragDropManager.getMonitor();
  const [, rerender] = useReducer((x) => x + 1, 0);

  useImperativeHandle(ref, () => ({
    update: rerender,
  }));

  const dropLine = getDropLineForMonitor(editor, monitor);

  return (
    <>
      {dropLine && dropLine.type === 'horizontal' && (
        <DebugHorizontalDropLine {...dropLine} />
      )}

      {dropLine && dropLine.type === 'vertical' && (
        <DebugVerticalDropLine {...dropLine} />
      )}
    </>
  );
});

const AboveEditable = ({ children }: { children: React.ReactNode }) => {
  const editor = useMyEditorRef();
  const dropLineOverlayRef = useRef<DropLineOverlayRef>(null);

  const [{ isDragging }, drop] = useDrop<
    DragItemNode,
    unknown,
    { isDragging: boolean }
  >(
    {
      accept: elementKinds,
      drop: (item, monitor) => onDropNode(editor, item, monitor),
      collect: (monitor) => ({
        isDragging: monitor.isOver(),
      }),
      hover: () => dropLineOverlayRef.current?.update(),
    },
    [editor]
  );

  drop(document.body);

  const [, rerender] = useReducer((x) => x + 1, 0);

  return (
    <>
      {children}
      {isDragging && <DropLineOverlay ref={dropLineOverlayRef} />}

      <div
        css={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          position: 'fixed',
          bottom: '1rem',
          right: '1rem',
          padding: '1rem',
          backgroundColor: 'white',
          border: '1px solid lightgrey',
          borderRadius: '0.5rem',
          boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)',
          zIndex: 1000,
          maxWidth: '300px',
        }}
        contentEditable={false}
      >
        Drop line strategy:
        {(['diamond', 'rectangle'] as const).map((strategy) => (
          <label>
            <input
              type="radio"
              name="getNearestStrategy"
              value="rectangle"
              checked={getNearestStrategy === strategy}
              onChange={() => {
                getNearestStrategy = strategy;
                rerender();
              }}
            />{' '}
            {strategy}
          </label>
        ))}
        <p>Diamond: Select the closest drop line to the mouse position.</p>
        <p>
          Rectangle: If the mouse is within 30px of a vertical drop line, select
          that drop line. Otherwise, select the closest horizontal drop line.
        </p>
      </div>
    </>
  );
};

export const createNewDndPlugin = createMyPluginFactory({
  key: 'new-dnd',
  renderAboveEditable: AboveEditable,
});
