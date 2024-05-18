import { type RemoteComputer } from '@decipad/remote-computer';
import type { MyEditor, MyValue } from '@decipad/editor-types';
import { ELEMENT_CODE_LINE_V2 } from '@decipad/editor-types';
import { isFlagEnabled } from '@decipad/feature-flags';
import type { PromiseOrType } from '@decipad/utils';
import { generateVarName } from '@decipad/utils';
import type { EElementOrText, PlateEditor, Value } from '@udecode/plate-common';
import { deleteText, getEditorString } from '@udecode/plate-common';
import { nanoid } from 'nanoid';
import type { BaseEditor, Path } from 'slate';
import { Transforms } from 'slate';
import { createCodeLine, createStructuredCodeLine } from './createCodeLine';
import { insertNodes } from './insertNodes';
import { requireBlockParentPath, requirePathBelowBlock } from './path';

export const insertCodeLineBelow = (
  editor: MyEditor,
  path: Path,
  select: boolean
) => {
  const elm = createCodeLine({ code: '' });

  insertNodes(editor, [elm], {
    at: requirePathBelowBlock(editor, path),
    select,
  });
};

export type GetAvailableIdentifier = (
  prefix: string,
  start?: number
) => PromiseOrType<string>;

export const insertStructuredCodeLineBelow = async <
  TV extends Value = MyValue,
  TE extends PlateEditor<TV> = PlateEditor<TV>
>({
  editor,
  path,
  code = '',
  varName,
  select = false,
  getAvailableIdentifier,
}: {
  editor: TE;
  path: Path;
  select?: boolean;
  getAvailableIdentifier: GetAvailableIdentifier;
  code?: string;
  varName?: string;
}): Promise<string> => {
  const newId = nanoid();
  const elm = createStructuredCodeLine({
    id: newId,
    varName: await getAvailableIdentifier(
      varName ?? generateVarName(isFlagEnabled('SILLY_NAMES')),
      1
    ),
    code,
  }) as EElementOrText<TV>;

  const pathBelow = requirePathBelowBlock(editor, path);
  insertNodes(editor, [elm], { at: pathBelow });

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
  getAvailableIdentifier: RemoteComputer['getAvailableIdentifier'];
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
    deleteText(editor, { at: blockPath });
  }
};
