import { TitleValue } from '@decipad/editor-types';
import { type TEditor } from '@udecode/plate';
import { createEditor } from 'slate';
import { ReactEditor, withReact } from 'slate-react';

type TitleEditor = TEditor<TitleValue>;

export const createTitleEditor = (): TitleEditor & ReactEditor => {
  const editor = withReact(createEditor());
  return editor as TitleEditor & ReactEditor;
};
