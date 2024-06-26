import type { MyNode, MyEditor } from '@decipad/editor-types';
import { ELEMENT_LAYOUT } from '@decipad/editor-types';
import { toDOMNode, getParentNode } from '@udecode/plate-common';
import { columnGap, blockGap } from './constants';
import type { Path } from 'slate';
import type { Rect } from './types';

export const getNodeRect = (
  editor: MyEditor,
  node: MyNode,
  path: Path
): Rect | null => {
  const domNode = toDOMNode(editor, node);
  if (!domNode) return null;

  const selfRect = domNode.getBoundingClientRect();
  const selfComputedStyle = window.getComputedStyle(domNode);

  const parentNode: MyNode | undefined = getParentNode(editor, path)?.[0];
  const parentIsLayout = parentNode?.type === ELEMENT_LAYOUT;

  /**
   * yStart and yEnd are dependent on the parent layout if it exists, or the
   * block itself otherwise.
   */
  const [layoutOrSelfRect, layoutOrSelfComputedStyle] = (() => {
    const selfPair = [selfRect, selfComputedStyle] as const;

    if (!parentIsLayout) return selfPair;

    const layoutDomNode = toDOMNode(editor, parentNode);
    if (!layoutDomNode) return selfPair;

    const layoutRect = layoutDomNode.getBoundingClientRect();
    const layoutComputedStyle = window.getComputedStyle(layoutDomNode);

    return [layoutRect, layoutComputedStyle];
  })();

  const xStart =
    selfRect.left - parseFloat(selfComputedStyle.marginLeft) - columnGap / 2;
  const xEnd = selfRect.right + columnGap / 2;

  const yStart =
    layoutOrSelfRect.top + parseFloat(layoutOrSelfComputedStyle.paddingTop) / 2;
  const yEnd = layoutOrSelfRect.bottom + blockGap / 2;

  return { xStart, xEnd, yStart, yEnd };
};
