import { Element } from '@decipad/editor-types';
import { Editor, Path } from 'slate';
import { ReactEditor } from 'slate-react';

export const useFocused = (editor: ReactEditor, element: Element): boolean => {
  const sel = editor.selection;
  if (sel) {
    try {
      const path = ReactEditor.findPath(editor, element);
      if (path && Editor.hasPath(editor, path)) {
        if (Path.isCommon(path, sel.anchor.path)) {
          return true;
        }
      }
    } catch (err) {
      console.error(err);
    }
  }
  return false;
};
