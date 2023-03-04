import { Computer } from '@decipad/computer';
import { ELEMENT_CODE_LINE_V2, MyEditor } from '@decipad/editor-types';
import { getEditorString } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { BaseEditor, Path, Transforms } from 'slate';
import { createDeleteText } from '@decipad/editor-ops';
import { createCodeLine, createStructuredCodeLine } from './createCodeLine';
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

export const insertStructuredCodeLineBelow = ({
  editor,
  path,
  code = '',
  varName,
  select = false,
  getAvailableIdentifier,
}: {
  editor: MyEditor;
  path: Path;
  select?: boolean;
  getAvailableIdentifier: Computer['getAvailableIdentifier'];
  code?: string;
  varName?: string;
}): string => {
  const newId = nanoid();
  const elm = createStructuredCodeLine({
    id: newId,
    varName: getAvailableIdentifier(varName ?? 'Unnamed', 1),
    code,
  });

  const pathBelow = requirePathBelowBlock(editor, path);
  insertNodes(editor, elm, { at: pathBelow });

  if (select) {
    if (elm.type === ELEMENT_CODE_LINE_V2) {
      Transforms.select(editor as BaseEditor, [...pathBelow, 1]);
    } else {
      Transforms.select(editor as BaseEditor, [...pathBelow, 0]);
    }
  }
  return newId;
};

export const insertStructuredCodeLineBelowOrReplace = ({
  editor,
  path,
  code,
  select = false,
  getAvailableIdentifier,
}: {
  editor: MyEditor;
  path: Path;
  code?: string;
  select?: boolean;
  getAvailableIdentifier: Computer['getAvailableIdentifier'];
}) => {
  const blockPath = requireBlockParentPath(editor, path);
  const isBlockEmpty = !getEditorString(editor, blockPath);

  insertStructuredCodeLineBelow({
    editor,
    path: blockPath,
    code,
    select,
    getAvailableIdentifier,
  });
  if (isBlockEmpty) {
    const deleteText = createDeleteText('codeBlock');
    deleteText(editor, { at: blockPath });
  }
};
