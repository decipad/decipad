import { ELEMENT_TITLE, TitleElement, TitleValue } from '@decipad/editor-types';
import { type TEditor, isText } from '@udecode/plate';
import { createEditor } from 'slate';
import { ReactEditor, withReact } from 'slate-react';

type TitleEditor = TEditor<TitleValue>;

export const createTitleEditor = (): TitleEditor & ReactEditor => {
  const editor = withReact(createEditor());

  const { apply, normalizeNode } = editor;

  editor.apply = (e) => {
    // Prevents most slate operations,
    // as its just a textbox on steroids.
    if (
      e.type === 'insert_text' ||
      e.type === 'remove_text' ||
      e.type === 'set_selection'
    ) {
      apply(e);
    }
  };

  editor.normalizeNode = (entry) => {
    const [node, path] = entry;
    if (path[0] !== 0) {
      editor.removeNodes({ at: path });
      return;
    }

    if (isText(node) && path[1] !== 0) {
      editor.removeNodes({ at: path });
      return;
    }
    normalizeNode(entry);
  };

  const titleEl: TitleElement = {
    type: ELEMENT_TITLE,
    id: `title-id`,
    get children() {
      return (editor.children[0] as TitleElement)?.children;
    },
  };

  editor.children = [titleEl];

  return editor as TitleEditor & ReactEditor;
};
