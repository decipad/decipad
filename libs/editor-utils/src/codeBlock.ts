import { MyEditor } from '@decipad/editor-types';
import { deleteText, getEditorString, nanoid } from '@udecode/plate';
import { Path } from 'slate';
import { Computer } from '@decipad/computer';
import { createStructuredCodeLine, createCodeLine } from './createCodeLine';
import { insertNodes } from './insertNodes';
import { requireBlockParentPath, requirePathBelowBlock } from './path';

export const insertCodeLineBelow = (
  editor: MyEditor,
  path: Path,
  select: boolean
) => {
  const elm = createCodeLine({ code: '' });

  insertNodes(editor, elm, {
    at: requirePathBelowBlock(editor, path),
    select,
  });
};

export const insertStructuredCodeLineBelow = (
  editor: MyEditor,
  path: Path,
  select: boolean,
  getAvailableIdentifier: Computer['getAvailableIdentifier'],
  code?: string,
  varName?: string
): string => {
  const newId = nanoid();
  const elm = createStructuredCodeLine({
    id: newId,
    varName: getAvailableIdentifier(varName ?? 'Name', 1),
    code,
  });

  insertNodes(editor, elm, {
    at: requirePathBelowBlock(editor, path),
    select,
  });

  return newId;
};

export const insertStructuredCodeLineBelowOrReplace = (
  editor: MyEditor,
  path: Path,
  select: boolean,
  getAvailableIdentifier: Computer['getAvailableIdentifier']
) => {
  const blockPath = requireBlockParentPath(editor, path);
  const isBlockEmpty = !getEditorString(editor, blockPath);

  insertStructuredCodeLineBelow(
    editor,
    blockPath,
    select,
    getAvailableIdentifier
  );
  if (isBlockEmpty) {
    deleteText(editor, { at: blockPath });
  }
};
