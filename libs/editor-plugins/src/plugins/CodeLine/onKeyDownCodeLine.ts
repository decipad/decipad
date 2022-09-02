import React from 'react';
import {
  BlockElement,
  MyEditor,
  ELEMENT_CODE_LINE,
} from '@decipad/editor-types';
import {
  focusEditor,
  getBlockAbove,
  getEndPoint,
  getNextNode,
} from '@udecode/plate';
import { filterStatementSeparator } from './filterStatementSeparator';

export const onKeyDownCodeLine =
  (editor: MyEditor) => (event: React.KeyboardEvent<unknown>) => {
    if (event.key !== 'Enter') return;

    const codeLine = findCodeLineParentEntry(editor);
    if (!codeLine) return;

    const shouldSoftBreak = filterStatementSeparator(editor)(codeLine);

    if (shouldSoftBreak) {
      event.preventDefault();
      editor.insertText('\n');
    } else {
      jumpToCodeLineEnd(editor);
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

const findCodeLineParentEntry = (editor: MyEditor) => {
  const entry = getBlockAbove<BlockElement>(editor);
  if (!entry) return;

  const [node] = entry;
  if (node.type !== ELEMENT_CODE_LINE) return null;

  return entry;
};
