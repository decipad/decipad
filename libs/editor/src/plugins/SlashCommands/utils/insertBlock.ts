import { SPEditor, unwrapList } from '@udecode/plate';
import { Editor, Location, Transforms } from 'slate';

export const insertBlock =
  (format: (_editor: SPEditor, _at: Location) => void) =>
  (editor: SPEditor, at: Location): void => {
    // Delete the slash text
    Transforms.delete(editor, { at });
    unwrapList(editor);

    format(editor, at);
  };
