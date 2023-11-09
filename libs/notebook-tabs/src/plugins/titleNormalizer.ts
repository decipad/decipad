import { isElement } from '@udecode/plate';
import {
  ELEMENT_TITLE,
  createTPluginFactory,
  NotebookValue,
} from '@decipad/editor-types';

export const createTitleNormalizer = createTPluginFactory<{}, NotebookValue>({
  key: 'TITLE_NORMALIZER',
  withOverrides: (editor) => {
    const { normalizeNode } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry) => {
      const [node, path] = entry;
      if (isElement(node) && node.type === ELEMENT_TITLE && path[0] !== 0) {
        editor.apply({
          type: 'remove_node',
          path,
          node,
        });
        return;
      }
      return normalizeNode(entry);
    };
    return editor;
  },
});
