import { Path } from 'slate';
import { getNodeChildren, TEditor, Value } from '@udecode/plate';

export const getTableRowCount = (
  editor: TEditor<Value>,
  tablePath: Path
): number => {
  return Array.from(getNodeChildren(editor, tablePath)).length - 2;
};
