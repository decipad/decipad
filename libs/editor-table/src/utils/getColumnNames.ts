import { Path } from 'slate';
import { getNodeChildren, getNodeString, TEditor, Value } from '@udecode/plate';

export const getColumnNames = (
  editor: TEditor<Value>,
  path: Path
): Set<string> => {
  const headerRowPath = [...path, 1];
  return new Set(
    Array.from(getNodeChildren(editor, headerRowPath)).map((th) =>
      getNodeString(th[0])
    )
  );
};
