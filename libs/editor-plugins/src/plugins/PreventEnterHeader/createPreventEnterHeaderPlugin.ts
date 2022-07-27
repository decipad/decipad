import { MyEditor, ELEMENT_H1 } from '@decipad/editor-types';
import { getParentNode } from '@udecode/plate';
import { isElementOfType } from '@decipad/editor-utils';
import { Range, Transforms } from 'slate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';

/*
 * Prevents the abiltiy from pressing enter on the title,
 * Unless the cursor is at the very end of the title.
 */

export const createPreventEnterHeaderPlugin = createOnKeyDownPluginFactory({
  name: 'PREVENT_ENTER_HEADER',
  plugin: (editor: MyEditor) => (event) => {
    const { selection } = editor;
    if (!selection) return;

    const cursor = Range.start(selection);
    const parentNode = getParentNode(editor, cursor);

    if (!parentNode) return;
    const [node] = parentNode;

    if (isElementOfType(node, ELEMENT_H1) && event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      console.log('Hello, this is header and I pressed enter');
    }
  },
});
