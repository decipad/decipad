import { TEditor, isElement } from '@udecode/plate';
import { Editor, Path } from 'slate';
import { ELEMENT_COLUMNS } from '../elements';

export const hasLayoutParent = (editor: TEditor, path: Path): boolean => {
  return !!Editor.above(editor, {
    at: path,
    match: (node) => isElement(node) && node.type === ELEMENT_COLUMNS,
  });
};
