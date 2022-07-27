import { MyEditor, ELEMENT_H1 } from '@decipad/editor-types';
import { getParentNode, moveSelection } from '@udecode/plate';
import { isElementOfType } from '@decipad/editor-utils';
import { Range } from 'slate';
import { createOnKeyDownPluginFactory } from '../../pluginFactories';

export const createPreventEnterHeaderPlugin = createOnKeyDownPluginFactory({
  name: 'PREVENT_ENTER_HEADER',
  plugin: (editor: MyEditor) => (event) => {
    const { selection } = editor;
    if (!selection) return;

    const cursor = Range.start(selection);
    const parentNode = getParentNode(editor, cursor);

    if (!parentNode) return;
    const [node] = parentNode;

    if (
      isElementOfType(node, ELEMENT_H1) &&
      event.key === 'Enter' &&
      node.children[0].text.length === 0
    ) {
      event.preventDefault();
      event.stopPropagation();
      moveSelection(editor, {
        distance: 1,
      });
    }
  },
});
