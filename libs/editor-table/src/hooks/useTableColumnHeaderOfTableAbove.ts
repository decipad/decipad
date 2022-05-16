import {
  ELEMENT_TABLE,
  isElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import {
  assertElementType,
  usePath,
  useElementAbove,
} from '@decipad/editor-utils';
import { usePlateEditorRef } from '@udecode/plate';
import { Node } from 'slate';

const isTable = (node: Node) => {
  return isElement(node) && node.type === ELEMENT_TABLE;
};

export const useTableColumnHeaderOfTableAbove = (
  element: Node,
  columnId: string
): TableHeaderElement | undefined => {
  const editor = usePlateEditorRef();
  const path = usePath(editor, element);
  const table = useElementAbove(editor, { at: path, match: isTable });

  if (table) {
    assertElementType(table, ELEMENT_TABLE);
    const firstRow = table.children[1];
    return firstRow.children.find((th) => th.id === columnId);
  }
  return undefined;
};
