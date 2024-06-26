import type { MyEditor, MyElement } from '@decipad/editor-types';
import { ELEMENT_LAYOUT } from '@decipad/editor-types';
import { getNode, getNodeChildren } from '@udecode/plate-common';
import { getNodeRect } from './getNodeRect';
import type { DropArea, DropLine, DropLocation } from './types';
import { findElementById, isColumnableKind } from '@decipad/editor-utils';

export interface GetDropLocationsOptions {
  allowColumns?: boolean;
  allowDragOntoOwnMargin?: boolean;
  draggingIds?: string[];
}

export const getDropLocations = (
  editor: MyEditor,
  options: GetDropLocationsOptions = {}
): DropLocation[] => {
  const horizontalDropLines = getHorizontalDropLines(editor, options);
  const verticalDropLines = options.allowColumns
    ? getVerticalDropLines(editor, options)
    : [];
  const dropAreas = getDropAreas(editor, options);
  return [...horizontalDropLines, ...verticalDropLines, ...dropAreas];
};

const getHorizontalDropLines = (
  editor: MyEditor,
  { draggingIds = [] }: GetDropLocationsOptions
): DropLine[] => {
  const editorChildren = Array.from(getNodeChildren(editor, []));

  let previousWasBeingDragged = false;

  return editorChildren.flatMap(([node, path]) => {
    /**
     * Do not return a drop line between a pair of nodes that are both being
     * dragged.
     */
    const isBeingDragged = draggingIds.includes(node.id);
    const isPairOfDraggedNodes = isBeingDragged && previousWasBeingDragged;
    previousWasBeingDragged = isBeingDragged;
    if (isPairOfDraggedNodes) {
      return [];
    }

    const rect = getNodeRect(editor, node, path);
    if (!rect) return [];

    const { yStart, xStart, xEnd } = rect;
    const crossAxis = { start: xStart, end: xEnd };

    const dropLineAbove: DropLine = {
      type: 'horizontalDropLine',
      id: node.id,
      path,
      direction: 'before',
      mainAxis: yStart,
      crossAxis,
      confineToCrossAxis: false,
    };

    return [dropLineAbove];
  });
};

type PartialVerticalDropLine = Pick<
  DropLine,
  'type' | 'id' | 'path' | 'direction' | 'confineToCrossAxis'
>;

const getVerticalDropLines = (
  editor: MyEditor,
  { draggingIds = [] }: GetDropLocationsOptions
): DropLine[] => {
  const editorChildren = Array.from(getNodeChildren(editor, []));

  const partialVerticalDropLines: PartialVerticalDropLine[] =
    editorChildren.flatMap(([node, path]) => {
      // Can't drag a node into a column with itself
      if (draggingIds.includes(node.id)) return [];

      /**
       * If the node is a group of columns, we want to return drop lines
       * to the left and right of each column.
       */
      if (node.type === ELEMENT_LAYOUT) {
        const nodeChildren = Array.from(getNodeChildren(editor, path));

        return nodeChildren.flatMap(([childNode, childPath], index) => {
          const isLast = index === nodeChildren.length - 1;

          const directions: ('before' | 'after')[] = isLast
            ? ['before', 'after']
            : ['before'];

          return directions.map((direction) => ({
            type: 'verticalDropLine',
            id: childNode.id,
            path: childPath,
            direction,
            confineToCrossAxis: true,
          }));
        });
      }

      /**
       * Otherwise, if the node can form part of a column, return a drop line
       * either side of it.
       */
      if (isColumnableKind(node.type)) {
        return (['before', 'after'] as const).map((direction) => ({
          type: 'verticalDropLine',
          id: node.id,
          path,
          direction,
          confineToCrossAxis: true,
        }));
      }

      return [];
    });

  return partialVerticalDropLines.flatMap((partialDropLine) => {
    const { path, direction } = partialDropLine;

    const node = getNode(editor, path);
    if (!node) return [];

    const rect = getNodeRect(editor, node, path);
    if (!rect) return [];

    const { xStart, yStart, xEnd, yEnd } = rect;

    return [
      {
        ...partialDropLine,
        mainAxis: direction === 'before' ? xStart : xEnd,
        crossAxis: { start: yStart, end: yEnd },
      },
    ];
  });
};

const getDropAreas = (
  editor: MyEditor,
  { draggingIds = [], allowDragOntoOwnMargin }: GetDropLocationsOptions
): DropArea[] => {
  if (!allowDragOntoOwnMargin) return [];

  if (draggingIds.length !== 1) return [];
  const itemId = draggingIds[0];

  const entry = findElementById<MyElement>(editor, itemId);
  if (!entry) return [];

  const [node, path] = entry;

  const nodeRect = getNodeRect(editor, node, path);
  if (!nodeRect) return [];

  return [
    {
      type: 'dropArea',
      id: node.id,
      path,
      rects: [
        // Left
        {
          xStart: 0, // FIXME
          xEnd: nodeRect.xStart,
          yStart: nodeRect.yStart,
          yEnd: nodeRect.yEnd,
        },
        // Right
        {
          xStart: nodeRect.xEnd,
          xEnd: window.innerWidth, // FIXME
          yStart: nodeRect.yStart,
          yEnd: nodeRect.yEnd,
        },
      ],
    },
  ];
};
