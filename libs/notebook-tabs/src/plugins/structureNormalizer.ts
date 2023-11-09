import {
  ELEMENT_TAB,
  ELEMENT_TITLE,
  createTPluginFactory,
  NotebookValue,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { IsTab, IsTitle } from '../utils';

export const createStructureNormalizer = createTPluginFactory<
  {},
  NotebookValue
>({
  key: 'STRUCTURE_NORMALIZER',
  withOverrides: (editor) => {
    const { normalizeNode } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry) => {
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
        return;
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
        return;
      }

      for (const [childIndex, child] of editor.children.slice(1).entries()) {
        if (!IsTab(child)) {
          if (IsTitle(child)) {
            editor.apply({
              type: 'remove_node',
              path: [childIndex + 1],
              node: child,
            });
          } else {
            editor.apply({
              type: 'move_node',
              path: [childIndex + 1],
              newPath: [1, editor.children[1].children.length],
            });
          }
          return;
        }
      }

      return normalizeNode(entry);
    };
    return editor;
  },
});
