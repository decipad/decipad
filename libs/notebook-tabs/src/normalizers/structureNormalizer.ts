import { ELEMENT_TAB, ELEMENT_TITLE } from '@decipad/editor-types';
import { RootEditorNormalizer } from '../types';
import { nanoid } from 'nanoid';
import { IsTab } from '../utils';

export const structureNormalizer: RootEditorNormalizer = (editor) => {
  const title = editor.children[0];
  if (!title) {
    editor.apply({
      type: 'insert_node',
      path: [0],
      node: {
        type: ELEMENT_TITLE,
        id: nanoid(),
        children: [{ text: 'Welcome to Decipad!' }],
      },
    });
    return true;
  }

  if (editor.children.length < 2) {
    editor.apply({
      type: 'insert_node',
      path: [1],
      node: {
        type: ELEMENT_TAB,
        name: 'First tab',
        children: [],
      },
    });
    return true;
  }

  for (const [childIndex, child] of editor.children.slice(1).entries()) {
    if (!IsTab(child)) {
      editor.apply({
        type: 'remove_node',
        path: [childIndex + 1],
        node: child,
      });
      return true;
    }
  }

  return false;
};
