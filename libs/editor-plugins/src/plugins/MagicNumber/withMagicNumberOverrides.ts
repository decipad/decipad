/* eslint-disable no-param-reassign */
import { WithOverride, isCollapsed } from '@udecode/plate';
import { Editor } from 'slate';
import { removeMagicNumberInput } from './transforms';
import { findMagicNumberInput } from './queries';

export const withMagicNumberOverrides: WithOverride = (editor) => {
  const { deleteBackward } = editor;

  editor.deleteBackward = (unit) => {
    if (editor.selection && isCollapsed(editor.selection)) {
      const before = Editor.before(editor, editor.selection?.focus);
      const currentMentionInput = findMagicNumberInput(editor, { at: before });
      if (currentMentionInput) {
        return removeMagicNumberInput(editor, currentMentionInput[1]);
      }

      deleteBackward(unit);
    }
  };

  return editor;
};
