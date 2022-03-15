import { isElement, TEditor, TNode } from '@udecode/plate';
import { Editor, Path, Transforms } from 'slate';
import { ColumnsElement, ELEMENT_COLUMNS } from '@decipad/editor-types';

export const hasLayoutParent = (editor: TEditor, path: Path): boolean => {
  return !!Editor.above(editor, {
    at: path,
    match: (node) => isElement(node) && node.type === ELEMENT_COLUMNS,
  });
};

export const insertNodeandWrapLayout = (
  editor: TEditor,
  node: TNode,
  path: Path
): void => {
  Editor.withoutNormalizing(editor, () => {
    if (!hasLayoutParent(editor, path)) {
      Transforms.wrapNodes(
        editor,
        {
          type: ELEMENT_COLUMNS,
        } as ColumnsElement,
        { at: path }
      );
    }

    Transforms.insertNodes(editor, node, {
      at: hasLayoutParent(editor, path) ? Path.next(path) : [...path, 1],
    });
  });
};
