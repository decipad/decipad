import { isElement } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { MyEditor, MyNodeEntry } from '@decipad/editor-types';
import { createSetNodes } from '@decipad/editor-ops';

export const normalizeElementIdPlugin = (editor: MyEditor) => {
  const setNodes = createSetNodes('normalizeElementIdPlugin');

  return ([node, path]: MyNodeEntry) => {
    if (isElement(node) && !node.id) {
      const newId = nanoid();
      // eslint-disable-next-line no-console
      console.log('assigning a missing id to', newId, path);
      setNodes(editor, { id: newId }, { at: path });
      return true;
    }

    return false;
  };
};
