import React from 'react';
import { MyEditor } from '@decipad/editor-types';
import { focusEditor, getEndPoint, getNextNode } from '@udecode/plate';

export const onKeyDownCodeLine =
  (editor: MyEditor) => (event: React.KeyboardEvent<unknown>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      jumpToCodeLineEnd(editor);
      return;
    }
  };

export const jumpToCodeLineEnd = (editor: MyEditor) => {
  const next = getNextNode(editor);
  if (!next) throw new Error("Can't find code line end");

  const codeLineEnd = getEndPoint(editor, next[1]);

  focusEditor(editor, {
    focus: codeLineEnd,
    anchor: codeLineEnd,
  });
};
