import { Path } from 'slate';
import { findNodePath, toSlateNode } from '@udecode/plate';
import { MyReactEditor } from '@decipad/editor-types';

export const findDomNodePath = (
  editor: MyReactEditor,
  node: Node
): Path | undefined => {
  const slateNode = toSlateNode(editor, node);
  if (!slateNode) return;

  return findNodePath(editor, slateNode);
};
