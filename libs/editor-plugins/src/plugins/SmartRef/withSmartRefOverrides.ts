/* eslint-disable no-param-reassign */
import { getPointAfter, getPointBefore, isCollapsed } from '@udecode/plate';
import { MyWithOverride } from '@decipad/editor-types';
import { removeSmartRef } from './transforms';
import { findSmartRef } from './queries';

export const withSmartRefOverrides: MyWithOverride = (editor) => {
  const { deleteBackward, deleteForward } = editor;

  editor.deleteBackward = (unit) => {
    if (editor.selection && isCollapsed(editor.selection)) {
      const before = getPointBefore(editor, editor.selection?.focus);
      const smartRef = findSmartRef(editor, { at: before });
      if (smartRef) {
        removeSmartRef(editor, smartRef[1]);
        return;
      }
    }
    deleteBackward(unit);
  };

  editor.deleteForward = (unit) => {
    if (editor.selection && isCollapsed(editor.selection)) {
      const after = getPointAfter(editor, editor.selection?.focus);
      const currentMentionInput = findSmartRef(editor, { at: after });
      if (currentMentionInput) {
        removeSmartRef(editor, currentMentionInput[1]);
        return;
      }
    }
    deleteForward(unit);
  };

  return editor;
};
