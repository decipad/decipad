import { Computer } from '@decipad/computer';
import { ELEMENT_CODE_LINE_V2, MyEditor } from '@decipad/editor-types';
import { deleteText, getEditorString } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { BaseEditor, Path, Transforms } from 'slate';
import {
  createCodeLine,
  CreateCodeLineOptions,
  createStructuredCodeLine,
} from './createCodeLine';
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
  type = 'value',
  getAvailableIdentifier,
}: {
  editor: MyEditor;
  path: Path;
  select?: boolean;
  getAvailableIdentifier: Computer['getAvailableIdentifier'];
  code?: string;
  type?: CreateCodeLineOptions['type'];
  varName?: string;
}): string => {
  const newId = nanoid();
  const elm = createStructuredCodeLine({
    id: newId,
    varName: getAvailableIdentifier(varName ?? 'Unnamed', 1),
    code,
    type,
  });

  const pathBelow = requirePathBelowBlock(editor, path);
  const blockPath = requireBlockParentPath(editor, path);
  const isBlockEmpty = !getEditorString(editor, blockPath); // for markdown replacement

  insertNodes(editor, elm, { at: pathBelow });

  if (select) {
    if (elm.type === ELEMENT_CODE_LINE_V2) {
      Transforms.select(editor as BaseEditor, [...pathBelow, 1]);
    } else {
      Transforms.select(editor as BaseEditor, [...pathBelow, 0]);
    }
  }

  if (isBlockEmpty) {
    deleteText(editor, { at: blockPath });
  }

  return newId;
};
