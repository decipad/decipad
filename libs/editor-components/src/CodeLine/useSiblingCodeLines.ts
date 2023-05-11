import { ELEMENT_CODE_LINE, MyElement } from '@decipad/editor-types';
import { useEditorChangeState } from '@decipad/react-contexts';
import {
  getNextNode,
  isElement,
  getPreviousNode,
  findNodePath,
  getPreviousPath,
} from '@udecode/plate';
import { Path } from 'slate';

export const useSiblingCodeLines = (element: MyElement) =>
  useEditorChangeState(
    (editor) => {
      const currentPath = findNodePath(editor, element);
      const isNearbyVisibleCodeLine = (n: unknown, p: Path) => {
        const previousPath = currentPath && getPreviousPath(currentPath);
        return (
          currentPath != null &&
          previousPath != null &&
          isElement(n) &&
          n.type === ELEMENT_CODE_LINE &&
          (Path.equals(Path.next(currentPath), p) ||
            Path.equals(previousPath, p))
        );
      };

      return {
        hasNext: !!getNextNode<MyElement>(editor, {
          at: currentPath,
          match: isNearbyVisibleCodeLine,
        }),
        hasPrevious: !!getPreviousNode<MyElement>(editor, {
          at: currentPath,
          match: isNearbyVisibleCodeLine,
        }),
      };
    },
    { hasNext: false, hasPrevious: false }
  );
