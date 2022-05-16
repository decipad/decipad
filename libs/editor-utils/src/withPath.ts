import { Element, Path } from 'slate';
import { findNodePath } from '@udecode/plate';
import { MyReactEditor } from '@decipad/editor-types';

type WithPathFunction = (path: Path) => void;

export const withPath = (
  editor: MyReactEditor,
  element: Element,
  fn: WithPathFunction
): void => {
  const path = findNodePath(editor, element);
  if (path) {
    fn(path);
  }
};
