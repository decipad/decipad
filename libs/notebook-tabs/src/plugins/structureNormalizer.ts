import {
  ELEMENT_TAB,
  ELEMENT_TITLE,
  createTPluginFactory,
  NotebookValue,
  ELEMENT_PARAGRAPH,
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
          if (editor.children.length < 2) {
            editor.apply({
              type: 'insert_node',
              path: [1],
              node: {
                id: nanoid(),
                type: ELEMENT_TAB,
                name: 'First tab',
                icon: undefined,
                isHidden: undefined,
                children: [
                  {
                    type: ELEMENT_PARAGRAPH,
                    children: [{ text: '' }],
                  },
                ],
              },
            });
            return;
          }
        }
      }

      if (path.length === 1 && path[0] > 0) {
        let tabChildIndex = editor.children.findIndex(IsTab);
        const foundTabChildAtFirst = tabChildIndex >= 0;
        if (!foundTabChildAtFirst) {
          editor.apply({
            type: 'insert_node',
            path: [1],
            node: {
              type: ELEMENT_TAB,
              name: 'First tab',
              children: [],
            },
          });
          tabChildIndex = 1;
        }
        if (!IsTab(node)) {
          editor.apply({
            type: 'move_node',
            path: [path[0] + 1],
            newPath: [
              tabChildIndex,
              foundTabChildAtFirst
                ? editor.children[tabChildIndex].children.length
                : 0,
            ],
          });
          return;
        }
      }

      return normalizeNode(entry);
    };
    return editor;
  },
});
