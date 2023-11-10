import {
  ELEMENT_PARAGRAPH,
  isElement,
  isText,
  withoutNormalizing,
} from '@udecode/plate';
import {
  createTPluginFactory,
  NotebookValue,
  ELEMENT_TAB,
} from '@decipad/editor-types';

export const createTabNormalizer = createTPluginFactory<{}, NotebookValue>({
  key: 'TITLE_NORMALIZER',
  withOverrides: (editor) => {
    const { normalizeNode } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry) => {
      const [node, path] = entry;
      if (isElement(node) && node.type === ELEMENT_TAB) {
        if (node.children.length === 0) {
          editor.apply({
            type: 'insert_node',
            path: [...path, 0],
            node: {
              type: ELEMENT_PARAGRAPH,
              children: [{ text: '' }],
            },
          });
          return;
        }
        if (isText(node.children[0])) {
          withoutNormalizing(editor, () => {
            editor.apply({
              type: 'remove_node',
              path: [...path, 0],
              node: node.children[0],
            });
            editor.apply({
              type: 'insert_node',
              path: [...path, 0],
              node: {
                type: ELEMENT_PARAGRAPH,
                children: [{ text: '' }],
              },
            });
          });
        }
      }
      return normalizeNode(entry);
    };
    return editor;
  },
});
