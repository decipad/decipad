import {
  findNodePath,
  focusEditor,
  getNextNode,
  getEndPoint,
  TReactEditor,
  getNodeString,
  insertText,
} from '@udecode/plate';
import { InlineNumberElement } from '@decipad/editor-types';

export const jumpOutInlineNumber = (
  editor: TReactEditor,
  node: InlineNumberElement
) => {
  const bubblePath = findNodePath(editor, node);
  if (!bubblePath) return;

  const nextNode = getNextNode(editor, {
    at: bubblePath,
  });
  if (!nextNode) return;

  const [, nextPath] = nextNode;
  const startPoint = getEndPoint(editor, nextPath);

  focusEditor(editor, {
    focus: startPoint,
    anchor: startPoint,
  });
};

export const cleanUpInlineNumber = (
  editor: TReactEditor,
  node: InlineNumberElement
) => {
  const text = getNodeString(node);
  const clean = text
    // Remove leading spaces
    .replace(/^[\u200B-\u200D\uFEFF\s]+/, '')
    // Remove trailing spaces
    .replace(/[\u200B-\u200D\uFEFF\s]+$/, '')
    // Remove trailing dot (macOS behavior)
    .replace(/\.$/, '');

  const normalized = `\u200B${clean}\u200B`;
  const nodePath = findNodePath(editor, node);

  insertText(editor, normalized, { at: nodePath });
};
