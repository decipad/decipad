import { ELEMENT_CODE_LINE, ELEMENT_TD, MyEditor } from '@decipad/editor-types';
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
      if (event.key === 'Tab') {
        // Move to the next cell (to the right).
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
        path[1] += 1;
        try {
          select(editor, path);
        } catch (e) {
          // Catch when there is no next node.
        }
      }
    }
  },
});
