import { Path } from 'slate';
import { findNodePath } from '@udecode/plate';
import { MyEditor, MyElement } from '@decipad/editor-types';

type WithPathFunction = (path: Path) => void;

export const withPath = (
  editor: MyEditor,
  element: MyElement | undefined,
  fn: WithPathFunction
): void => {
  const path = element && findNodePath(editor, element);
  if (path) {
    fn(path);
  }
};
