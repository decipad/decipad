import { deleteText } from '@udecode/plate';
import { NodeEntry } from 'slate';
import { MyEditor, SmartRefElement } from '@decipad/editor-types';
import { relocateSelectionAfterRemoveIfNecessary } from '@decipad/editor-utils';

export const removeSmartRef = (
  editor: MyEditor,
  entry: NodeEntry<SmartRefElement>
) => {
  deleteText(editor, { at: [...entry[1], 0] });
  relocateSelectionAfterRemoveIfNecessary(editor, entry[1]);
};
