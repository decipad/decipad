import { Path } from 'slate';
import {
  hasNode,
  removeNodes,
  TEditor,
  Value,
  withoutNormalizing,
} from '@udecode/plate';

export const safeDelete = (editor: TEditor<Value>, path: Path): boolean => {
  if (hasNode(editor, path)) {
    withoutNormalizing(editor, () => {
      removeNodes(editor, { at: path });
    });
    return true;
  }
  return false;
};
