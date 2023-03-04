import { Path } from 'slate';
import { hasNode, withoutNormalizing } from '@udecode/plate';
import { MyEditor } from '@decipad/editor-types';
import { createRemoveNodes } from '@decipad/editor-ops';

const removeNodes = createRemoveNodes('safeDelete');

export const safeDelete = (editor: MyEditor, path: Path): boolean => {
  if (hasNode(editor, path)) {
    withoutNormalizing(editor, () => {
      removeNodes(editor, { at: path });
    });
    return true;
  }
  return false;
};
