import { H1Element, MyEditor } from '@decipad/editor-types';

export function getNotebookTitle(editor: MyEditor): H1Element {
  if (editor.children.length > 0 && editor.children[0].type === 'h1') {
    return editor.children[0];
  }
  throw new Error('H1 not present as first element');
}
