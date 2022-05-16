import { Path } from 'slate';
import { getNodeChildren, getNodeString, TEditor, Value } from '@udecode/plate';

export const isTableRowEmpty = (
  editor: TEditor<Value>,
  tablePath: Path,
  rowIndex: number
): boolean => {
  const rowPath = [...tablePath, rowIndex + 2];
  for (const [td] of getNodeChildren(editor, rowPath)) {
    if (getNodeString(td).length > 0) {
      return false;
    }
  }
  return true;
};
