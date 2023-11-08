import { ELEMENT_TITLE } from '@decipad/editor-types';
import { RootEditorNormalizer } from '../types';
import { isElement } from '@udecode/plate';

export const titleNormalizer: RootEditorNormalizer = (editor, [node, path]) => {
  if (isElement(node) && node.type === ELEMENT_TITLE && path[0] !== 0) {
    editor.apply({
      type: 'remove_node',
      path,
      node,
    });
    return true;
  }
  return false;
};
