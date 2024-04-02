import React, { useEffect, useReducer } from 'react';
import {
  COLUMN_KINDS,
  ELEMENT_COLUMNS,
  createMyPluginFactory,
} from '@decipad/editor-types';
import { TElement, toDOMNode, useEditorState } from '@udecode/plate-common';

const DebugRegion = ({
  top,
  left,
  width,
  height,
  color,
  opacity = 1,
}: {
  top: number;
  left: number;
  width: number;
  height: number;
  color: string;
  opacity?: number;
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        top,
        left,
        width,
        height,
        backgroundColor: color,
        opacity,
        pointerEvents: 'none',
        zIndex: 1000,
      }}
    />
  );
};

// const rainbowColors = [
//   'red',
//   'orange',
//   'yellow',
//   'green',
//   'blue',
//   'indigo',
//   'violet',
// ];

const blockGap = 24;
const columnGap = 52;

type VerticalDropLineNode = [TElement, 'left' | 'right'];
type VerticalDropLine = { x: number; top: number; height: number };

const AboveEditable = ({ children }: { children: React.ReactNode }) => {
  const editor = useEditorState();
  const [, rerender] = useReducer((x) => x + 1, 0);
  const [mousePosition, setMousePosition] = React.useState({
    x: 0,
    y: 0,
  });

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

  const elementBounds = editor.children
    .map((node) => {
      const domNode = toDOMNode(editor, node);
      if (!domNode) return null;
      const rect = domNode.getBoundingClientRect();
      return {
        top: rect.top + blockGap,
        bottom: rect.bottom,
      };
    })
    .filter((rect) => rect) as DOMRect[];

  const verticalDropLineNodes: VerticalDropLineNode[] = editor.children.flatMap(
    (node) => {
      if (node.type === ELEMENT_COLUMNS) {
        const rightDropLineNodes = node.children.map(
          (child) => [child, 'right'] as VerticalDropLineNode
        );
        const leftDropLineNode = [
          node.children[0],
          'left',
        ] as VerticalDropLineNode;
        return [leftDropLineNode, ...rightDropLineNodes];
      }

      if (COLUMN_KINDS.includes(node.type)) {
        return [
          [node, 'left'],
          [node, 'right'],
        ];
      }

      return [];
    }
  );

  const verticalDropLines: (VerticalDropLine | null)[] =
    verticalDropLineNodes.map(([node, side]) => {
      const domNode = toDOMNode(editor, node)?.childNodes[0]?.childNodes[1] as
        | HTMLElement
        | undefined;
      if (!domNode) return null;

      const rect = domNode.getBoundingClientRect();

      return {
        x:
          side === 'left'
            ? rect.left - columnGap / 2
            : rect.right + columnGap / 2,
        top: rect.top - blockGap / 2,
        height: rect.height + blockGap,
      };
    });

  const horizontalDropLineYs = elementBounds
    .slice(0, elementBounds.length - 1)
    .map((aboveRect, i) => {
      const belowRect = elementBounds[i + 1];
      return (aboveRect.bottom + belowRect.top) / 2;
    });

  if (elementBounds.length > 0) {
    horizontalDropLineYs.unshift(elementBounds[0].top - blockGap / 2);
    horizontalDropLineYs.push(
      elementBounds[elementBounds.length - 1].bottom + blockGap / 2
    );
  }

  const nearestHorizontalDropLineInfo = horizontalDropLineYs.reduce(
    (acc, y, index) => {
      const distance = Math.abs(y - mousePosition.y);
      if (!acc || distance < acc.distance) {
        return { distance, y, index };
      }
      return acc;
    },
    null as { distance: number; y: number; index: number } | null
  );

  const nearestVerticalDropLineInfo = verticalDropLines.reduce(
    (acc, line, index) => {
      if (!line) return acc;

      const inBounds =
        mousePosition.y > line.top && mousePosition.y < line.top + line.height;
      if (!inBounds) return acc;

      const distance = Math.abs(line.x - mousePosition.x);

      if (!acc || distance < acc.distance) {
        return { distance, line, index };
      }

      return acc;
    },
    null as { distance: number; line: VerticalDropLine; index: number } | null
  );

  const nearestDropLine = (() => {
    if (!nearestVerticalDropLineInfo)
      return (
        nearestHorizontalDropLineInfo && {
          type: 'horizontal',
          dropLine: nearestHorizontalDropLineInfo,
        }
      );

    if (!nearestHorizontalDropLineInfo)
      return {
        type: 'vertical',
        dropLine: nearestVerticalDropLineInfo,
      };

    const horizontalDistance = nearestHorizontalDropLineInfo.distance;
    const verticalDistance = nearestVerticalDropLineInfo.distance;

    if (horizontalDistance < verticalDistance) {
      return {
        type: 'horizontal',
        dropLine: nearestHorizontalDropLineInfo,
      };
    }

    return {
      type: 'vertical',
      dropLine: nearestVerticalDropLineInfo,
    };
  })();

  // const dropRegions = horizontalDropLineYs.map((y, i) => {
  //   const prevY = i === 0 ? undefined : horizontalDropLineYs[i - 1];
  //   const nextY = horizontalDropLineYs[i + 1] as number | undefined;

  //   const top = prevY ? (prevY + y) / 2 : 0;
  //   const bottom = nextY ? (nextY + y) / 2 : window.innerHeight;

  //   return {
  //     top,
  //     left: 0,
  //     width: window.innerWidth,
  //     height: bottom - top,
  //     color: rainbowColors[i % rainbowColors.length],
  //   };
  // });

  // const currentRegionIndex = dropRegions.findIndex((region) => {
  //   return (
  //     region.top < mousePosition.y &&
  //     region.top + region.height > mousePosition.y
  //   );
  // });

  return (
    <>
      {children}

      {/* dropRegions.map((rect, index) => (
        <DebugRegion
          key={index}
          top={rect.top}
          left={rect.left}
          width={rect.width}
          height={rect.height}
          color={rainbowColors[index % rainbowColors.length]}
          opacity={currentRegionIndex === index ? 0.5 : 0.2}
        />
      )) */}

      {horizontalDropLineYs.map((y, index) => (
        <DebugRegion
          key={index}
          top={y}
          left={0}
          width={window.innerWidth}
          height={2}
          color="black"
          // opacity={currentRegionIndex === index ? 1 : 0}
          opacity={
            nearestDropLine?.type === 'horizontal' &&
            nearestDropLine.dropLine.index === index
              ? 1
              : 0
          }
        />
      ))}

      {verticalDropLines.map(
        (line, index) =>
          line && (
            <DebugRegion
              key={index}
              top={line.top}
              left={line.x}
              width={2}
              height={line.height}
              color="black"
              opacity={
                nearestDropLine?.type === 'vertical' &&
                nearestDropLine.dropLine.index === index
                  ? 1
                  : 0
              }
            />
          )
      )}

      {JSON.stringify(nearestDropLine, null, 2)}
    </>
  );
};

export const createNewDndPlugin = createMyPluginFactory({
  key: 'new-dnd',
  renderAboveEditable: AboveEditable,
});
