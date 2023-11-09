import {
  ELEMENT_TAB,
  ELEMENT_TITLE,
  createTPluginFactory,
  NotebookValue,
} from '@decipad/editor-types';
import { nanoid } from 'nanoid';
import { IsTab } from '../utils';

export const createStructureNormalizer = createTPluginFactory<
  {},
  NotebookValue
>({
  key: 'STRUCTURE_NORMALIZER',
  withOverrides: (editor) => {
    const { normalizeNode } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry) => {
      const [node, path] = entry;

      if (path.length === 0) {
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
      }

      if (path.length === 1 && path[0] > 0) {
        if (!IsTab(node)) {
          editor.apply({
            type: 'move_node',
            path,
            newPath: [1, editor.children[1].children.length],
          });
          return;
        }
      }

      return normalizeNode(entry);
    };
    return editor;
  },
});
