import type { BaseEditor } from 'slate';
import { createEditor } from 'slate';
import type { ReactEditor } from 'slate-react';
import { withReact } from 'slate-react';

export type TitleEditor = BaseEditor & ReactEditor;

export const createTitleEditor = (): TitleEditor => withReact(createEditor());
