import { isElement } from '@udecode/plate';
import {
  ELEMENT_TITLE,
  ELEMENT_H1,
  createTPluginFactory,
  NotebookValue,
} from '@decipad/editor-types';
import cloneDeep from 'lodash.clonedeep';
import omit from 'lodash.omit';

export const createTitleNormalizer = createTPluginFactory<{}, NotebookValue>({
  key: 'TITLE_NORMALIZER',
  withOverrides: (editor) => {
    const { normalizeNode } = editor;
    // eslint-disable-next-line no-param-reassign
    editor.normalizeNode = (entry) => {
      const [node, path] = entry;
      if (isElement(node) && path[0] === 0) {
        if (node.type === ELEMENT_H1) {
          editor.apply({
            type: 'set_node',
            path,
            properties: omit(cloneDeep(node), 'children'),
            newProperties: {
              id: node.id,
              type: ELEMENT_TITLE,
            },
          });
          return;
        }
        if (node.type !== ELEMENT_TITLE) {
          // we have a foreign element that should not
          // be in the first position.
          // we should send it to the end of the document
          // so that the user does not loose any data.
          const sourceNodePath = path.slice(0, 2);
          const targetPath = [editor.children.length];
          editor.apply({
            type: 'move_node',
            path: sourceNodePath,
            newPath: targetPath,
          });
          return;
        }
      }
      return normalizeNode(entry);
    };
    return editor;
  },
});
