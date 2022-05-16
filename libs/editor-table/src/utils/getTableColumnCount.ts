import { Path } from 'slate';
import { getNodeChildren, hasNode, TEditor, Value } from '@udecode/plate';

export const getTableColumnCount = (
  editor: TEditor<Value>,
  tablePath: Path
): number | undefined => {
  const rowPath = [...tablePath, 1];
  if (hasNode(editor, rowPath)) {
    return Array.from(getNodeChildren(editor, rowPath)).length;
  }
  return undefined;
};
