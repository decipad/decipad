import {
  ELEMENT_CODE_LINE,
  ELEMENT_TD,
  MyEditor,
  TableHeaderElement,
} from '@decipad/editor-types';
import { getParentNode, moveSelection, select } from '@udecode/plate';
import { isElementOfType } from '@decipad/editor-utils';
import { Range } from 'slate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';

/**
 * This plugin handles navigation keys, such as
 * Tab and Enter. Different elements require different levels
 * of control, such as a table.
 */
export const createNavigationPlugin = createOnKeyDownPluginFactory({
  name: 'INDENT_ON_TAB',
  plugin: (editor: MyEditor) => (event) => {
    const { selection } = editor;
    if (!selection) return;

    const cursor = Range.start(selection);
    const parentNode = getParentNode(editor, cursor);

    if (!parentNode) return;
    const [node] = parentNode;

    // TODO: check selection is collapsed
    if (isElementOfType(node, ELEMENT_CODE_LINE) && event.key === 'Tab') {
      event.preventDefault();
      editor.insertText('\t');
    } else if (isElementOfType(node, ELEMENT_TD)) {
      // get the table element
      const table = getParentNode(editor, {
        anchor: {
          offset: 0,
          path: cursor.path.slice(0, 2),
        },
        focus: {
          offset: 0,
          path: cursor.path.slice(0, 2),
        },
      });

      if (!table) return;

      if (event.key === 'Tab') {
        // Move to the next cell (to the right).
        // or to the element below if at the end of the table (bottom right corner).
        event.preventDefault();
        try {
          moveSelection(editor, {
            distance: 1,
            unit: 'line',
          });
        } catch (e) {
          // Catch when there is no next node.
        }
      } else if (event.key === 'Enter') {
        // Move to the next row (below the current cell).
        event.preventDefault();
        event.stopPropagation();

        const path = [...cursor.path];

        try {
          // if user is at the last usable row of table
          if (table[0].children.length > path[1] + 1) {
            path[1] += 1;
            select(editor, path);
          } else if (
            (table[0].children[1] as TableHeaderElement).children.length - 1 >
            path[2]
          ) {
            // if the user is not on the bottom right cell
            path[1] = 2;
            path[2] += 1;
            select(editor, path);
          }
        } catch (e) {
          // just in case type casting goes wrong.
        }
      }
    }
  },
});
