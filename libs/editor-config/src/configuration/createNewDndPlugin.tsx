import React, { useEffect, useReducer } from 'react';
import { createMyPluginFactory } from '@decipad/editor-types';
import { toDOMNode, useEditorState } from '@udecode/plate-common';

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

const rainbowColors = [
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'indigo',
  'violet',
];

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
      // The DOM node itself has a large padding-top on it
      const domNode = toDOMNode(editor, node)?.childNodes[0] as
        | HTMLElement
        | undefined;
      return domNode?.getBoundingClientRect();
    })
    .filter((rect) => rect) as DOMRect[];

  const horizontalDropLineYs = elementBounds
    .slice(0, elementBounds.length - 1)
    .map((aboveRect, i) => {
      const belowRect = elementBounds[i + 1];
      return (aboveRect.bottom + belowRect.top) / 2;
    });

  if (elementBounds.length > 0) {
    horizontalDropLineYs.unshift(elementBounds[0].top - 12);
    horizontalDropLineYs.push(
      elementBounds[elementBounds.length - 1].bottom + 12
    );
  }

  const dropRegions = horizontalDropLineYs.map((y, i) => {
    const prevY = i === 0 ? undefined : horizontalDropLineYs[i - 1];
    const nextY = horizontalDropLineYs[i + 1] as number | undefined;

    const top = prevY ? (prevY + y) / 2 : 0;
    const bottom = nextY ? (nextY + y) / 2 : window.innerHeight;

    return {
      top,
      left: 0,
      width: window.innerWidth,
      height: bottom - top,
      color: rainbowColors[i % rainbowColors.length],
    };
  });

  const currentRegionIndex = dropRegions.findIndex((region) => {
    return (
      region.top < mousePosition.y &&
      region.top + region.height > mousePosition.y
    );
  });

  return (
    <>
      {children}

      {dropRegions.map((rect, index) => (
        <DebugRegion
          key={index}
          top={rect.top}
          left={rect.left}
          width={rect.width}
          height={rect.height}
          color={rainbowColors[index % rainbowColors.length]}
          opacity={currentRegionIndex === index ? 0.5 : 0.2}
        />
      ))}

      {horizontalDropLineYs.map((y, index) => (
        <DebugRegion
          key={index}
          top={y}
          left={0}
          width={window.innerWidth}
          height={2}
          color="black"
          opacity={currentRegionIndex === index ? 1 : 0}
        />
      ))}
    </>
  );
};

export const createNewDndPlugin = createMyPluginFactory({
  key: 'new-dnd',
  renderAboveEditable: AboveEditable,
});
