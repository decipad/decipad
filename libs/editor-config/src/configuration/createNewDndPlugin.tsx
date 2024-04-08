import React, { useEffect, useReducer } from 'react';
import type { MyEditor } from '@decipad/editor-types';
import {
  COLUMN_KINDS,
  ELEMENT_COLUMNS,
  createMyPluginFactory,
  useMyEditorRef,
} from '@decipad/editor-types';
import { getNode, getNodeChildren, toDOMNode } from '@udecode/plate-common';
import type { Path } from 'slate';

const blockGap = 24;
const columnGap = 52;

type BaseDropLine = {
  type: 'horizontal' | 'vertical';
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

/**
 * TODO: Fix these inaccuracies in how drop lines are positioned:
 *  - Headings lack spacing below
 *  - Lists lack spacing above
 *  - Multiple consecutive code lines do not act like other blocks
 */

const getDropLines = (editor: MyEditor): DropLine[] => {
  const editorChildren = Array.from(getNodeChildren(editor, []));

  const horizontalDropLines: HorizontalDropLine[] = editorChildren.flatMap(
    ([node, path], index) => {
      const domNode = toDOMNode(editor, node);
      if (!domNode) return [];

      const rect = domNode.getBoundingClientRect();
      const top = rect.top + blockGap;
      const { bottom } = rect;

      const bottomDropLine: DropLine = {
        type: 'horizontal',
        path,
        direction: 'after',
        mainAxis: bottom + blockGap / 2,
        crossAxis: null,
      };

      if (index === 0) {
        const topDropLine: DropLine = {
          type: 'horizontal',
          path,
          direction: 'before',
          mainAxis: top - blockGap / 2,
          crossAxis: null,
        };

        return [topDropLine, bottomDropLine];
      }

      return [bottomDropLine];
    }
  );

  type PartialVerticalDropLine = Pick<
    VerticalDropLine,
    'type' | 'path' | 'direction'
  >;

  const partialVerticalDropLines: PartialVerticalDropLine[] =
    editorChildren.flatMap(([node, path]) => {
      /**
       * If the node is a group of columns, we want to return drop lines
       * to the right of each column, and to the left of the first column.
       */
      if (node.type === ELEMENT_COLUMNS) {
        const nodeChildren = Array.from(getNodeChildren(editor, path));

        const rightDropLineNodes = nodeChildren.map(
          ([, childPath]) =>
            ({
              type: 'vertical',
              path: childPath,
              direction: 'after',
            } satisfies PartialVerticalDropLine as PartialVerticalDropLine)
        );

        const leftDropLineNode: PartialVerticalDropLine = {
          type: 'vertical',
          path: nodeChildren[0][1],
          direction: 'before',
        };

        return [leftDropLineNode, ...rightDropLineNodes];
      }

      /**
       * Otherwise, if the node can form part of a column, return a drop line
       * either side of it.
       */
      if (COLUMN_KINDS.includes(node.type)) {
        return (['before', 'after'] as const).map(
          (direction) =>
            ({
              type: 'vertical',
              path,
              direction,
            } satisfies PartialVerticalDropLine as PartialVerticalDropLine)
        );
      }

      return [];
    });

  const verticalDropLines: VerticalDropLine[] =
    partialVerticalDropLines.flatMap((partialDropLine) => {
      const { path, direction } = partialDropLine;

      const node = getNode(editor, path);
      const domNode = node && toDOMNode(editor, node);
      if (!domNode) return [];

      const rect = domNode.getBoundingClientRect();
      const { left } = rect;
      const { right } = rect;

      return [
        {
          ...partialDropLine,
          mainAxis:
            direction === 'before'
              ? left -
                parseFloat(getComputedStyle(domNode).marginLeft) -
                columnGap / 2
              : right + columnGap / 2,
          crossAxis: {
            start: rect.top + blockGap / 2,
            end: rect.bottom + blockGap / 2,
          },
        },
      ];
    });

  return [...horizontalDropLines, ...verticalDropLines];
};

const getNearestDropLine = (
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

const useDebugMousePosition = () => {
  const [mousePosition, setMousePosition] = React.useState({
    x: 0,
    y: 0,
  });

  const [, rerender] = useReducer((x) => x + 1, 0);

  useEffect(() => {
    const scrollTarget = document.querySelector('#overflowing-editor')!;
    scrollTarget.addEventListener('scroll', rerender);

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    document.addEventListener('mousemove', handleMouseMove);

    return () => {
      scrollTarget.removeEventListener('scroll', rerender);
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return mousePosition;
};

const AboveEditable = ({ children }: { children: React.ReactNode }) => {
  const editor = useMyEditorRef();

  const mousePosition = useDebugMousePosition();
  const dropLines = getDropLines(editor);
  const nearestDropLine = getNearestDropLine(dropLines, mousePosition);

  return (
    <>
      {children}

      {dropLines.map((dropLine, i) => {
        if (dropLine.type === 'horizontal') {
          return (
            <DebugHorizontalDropLine key={i} {...dropLine} opacity={0.25} />
          );
        }

        return <DebugVerticalDropLine key={i} {...dropLine} opacity={0.25} />;
      })}

      {nearestDropLine && nearestDropLine.type === 'horizontal' && (
        <DebugHorizontalDropLine {...nearestDropLine} />
      )}

      {nearestDropLine && nearestDropLine.type === 'vertical' && (
        <DebugVerticalDropLine {...nearestDropLine} />
      )}
    </>
  );
};

export const createNewDndPlugin = createMyPluginFactory({
  key: 'new-dnd',
  renderAboveEditable: AboveEditable,
});
