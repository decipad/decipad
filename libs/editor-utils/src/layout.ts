import {
  getAboveNode,
  insertNodes,
  isElement,
  TEditor,
  TNode,
  withoutNormalizing,
  wrapNodes,
} from '@udecode/plate';
import { Path } from 'slate';
import { ColumnsElement, ELEMENT_COLUMNS } from '@decipad/editor-types';

export const hasLayoutAncestor = (editor: TEditor, path: Path): boolean => {
  return !!getAboveNode(editor, {
    at: path,
    match: (node) => isElement(node) && node.type === ELEMENT_COLUMNS,
  });
};

export const insertNodeIntoColumns = (
  editor: TEditor,
  node: TNode,
  path: Path
): void => {
  withoutNormalizing(editor, () => {
    const hasLayoutAncestorElement = hasLayoutAncestor(editor, path);
    if (!hasLayoutAncestorElement) {
      wrapNodes(
        editor,
        {
          type: ELEMENT_COLUMNS,
        } as ColumnsElement,
        { at: path }
      );
    }

    insertNodes(editor, node, {
      at: hasLayoutAncestorElement ? Path.next(path) : [...path, 1],
    });
  });
};
