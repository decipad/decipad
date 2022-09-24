import {
  getNode,
  getNodeString,
  insertText,
  TElement,
  unwrapNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { Path } from 'slate';
import { MyEditor } from '@decipad/editor-types';

export const removeSmartRef = (editor: MyEditor, path: Path) =>
  withoutNormalizing(editor, () => {
    const node = getNode<TElement>(editor, path);
    if (node) {
      const content = getNodeString(node);
      insertText(editor, content, {
        at: { path: [...path, 0], offset: 0 },
      });
      unwrapNodes(editor, {
        at: path,
      });
    }
  });
