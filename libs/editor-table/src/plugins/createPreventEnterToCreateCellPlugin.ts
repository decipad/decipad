import { createOnKeyDownPluginFactory } from '@decipad/editor-plugins';
import { BlockElement, ELEMENT_TD } from '@decipad/editor-types';
import { getBlockAbove, TEditor } from '@udecode/plate';
import { Editor, NodeEntry, Transforms } from 'slate';

export const createPreventEnterToCreateCellPlugin =
  createOnKeyDownPluginFactory({
    name: 'PREVENT_ENTER_TO_CREATE_CELL_PLUGIN',
    plugin: (editor: TEditor) => (event) => {
      const entry = getBlockAbove(editor);
      if (!entry) return true;
      const [node, path] = entry as NodeEntry<BlockElement>;
      if (node.type === ELEMENT_TD) {
        const after = Editor.after(editor, path);
        if (after) {
          Transforms.select(editor, after);
        }
        event.stopPropagation();
        event.preventDefault();
        return false;
      }
      return true;
    },
  });
