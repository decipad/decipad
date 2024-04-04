import { BaseEditor, createEditor } from 'slate';

export type TitleEditor = BaseEditor;

export const createTitleEditor = (): TitleEditor => createEditor();
