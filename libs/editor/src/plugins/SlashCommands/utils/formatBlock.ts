import { Editor, Location } from 'slate';
import { SPEditor, insertNodes } from '@udecode/plate';
import type { Element } from '../../../utils/elementTypes';

export const formatBlock =
  (element: Element) =>
  (editor: SPEditor, at: Location): void => {
    // TODO fix headings again
    insertNodes<Element>(editor, element, {
      at,
      match: (n) => Editor.isBlock(editor, n),
      select: true,
    });
  };
