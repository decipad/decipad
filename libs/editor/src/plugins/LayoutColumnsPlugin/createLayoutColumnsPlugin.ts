/* eslint-disable no-param-reassign */
import {
  getRenderElement,
  insertNodes,
  isElement,
  isText,
  PlatePlugin,
  TDescendant,
  wrapNodes,
} from '@udecode/plate';
import { Node, NodeEntry } from 'slate';
import {
  ELEMENT_COLUMNS,
  ELEMENT_PARAGRAPH,
  ParagraphElement,
} from '../../elements';

const DEFAULT_COLUMNS = 2;

export const createLayoutColumnsPlugin = (): PlatePlugin => ({
  renderElement: getRenderElement(ELEMENT_COLUMNS),
  withOverrides: (editor) => {
    const { normalizeNode } = editor;

    editor.normalizeNode = (entry) => {
      const [node, path] = entry;
      if (isElement(node) && node.type === ELEMENT_COLUMNS) {
        for (const childEntry of Node.children(editor, path)) {
          const [childNode, childPath] = childEntry as NodeEntry<TDescendant>;

          if (isText(childNode)) {
            wrapNodes(
              editor,
              { type: ELEMENT_PARAGRAPH, children: [] },
              { at: childPath }
            );
            return;
          }
        }

        // Keep a minimum of items in the columns.
        if (node.children.length < DEFAULT_COLUMNS) {
          const missing = DEFAULT_COLUMNS - node.children.length;
          const x = Array.from({ length: missing }).map<
            Omit<ParagraphElement, 'id'>
          >(() => ({
            type: ELEMENT_PARAGRAPH,
            children: [{ text: '' }],
          }));
          insertNodes(editor, x, { at: [...path, missing] });
        }
      }

      return normalizeNode(entry);
    };

    return editor;
  },
});
