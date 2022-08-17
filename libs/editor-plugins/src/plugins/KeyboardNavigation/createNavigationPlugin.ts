import { ELEMENT_CODE_LINE, ELEMENT_TD, MyEditor } from '@decipad/editor-types';
import { findNodePath, getParentNode, select } from '@udecode/plate';
import { isElementOfType } from '@decipad/editor-utils';
import { Path, Range } from 'slate';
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

    if (isElementOfType(node, ELEMENT_CODE_LINE) && event.key === 'Tab') {
      event.preventDefault();
      editor.insertText('\t');
    } else if (isElementOfType(node, ELEMENT_TD) && event.key === 'Tab') {
      event.preventDefault();
      const path = findNodePath(editor, node);
      if (!path) return;
      select(editor, Path.next(path));
    } else if (isElementOfType(node, ELEMENT_TD) && event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      const path = findNodePath(editor, node);
      if (!path) return;
      select(editor, [path[0], path[1] + 1, path[2]]);
    }
  },
});
