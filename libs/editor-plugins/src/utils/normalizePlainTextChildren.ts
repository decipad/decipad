import { MyEditor, MyNodeEntry } from '@decipad/editor-types';
import { getNodeString, isElement, isText } from '@udecode/plate';
import { createRemoveNodes, createUnwrapNodes } from '@decipad/editor-ops';
import { normalizeExcessProperties } from './normalize';

export const normalizePlainTextChildren = (
  editor: MyEditor,
  children: Iterable<MyNodeEntry>
) => {
  const removeNodes = createRemoveNodes('normalizePlainTextChildren');
  const unwrapNodes = createUnwrapNodes('normalizePlainTextChildren');

  for (const childEntry of children) {
    const [childNode, childPath] = childEntry;

    if (isElement(childNode)) {
      const str = getNodeString(childNode);
      if (str === '') {
        // unwrapNodes does nothing if the element is empty
        removeNodes(editor, { at: childPath });
        return true;
      }

      unwrapNodes(editor, { at: childPath });
      return true;
    }

    if (isText(childNode)) {
      if (normalizeExcessProperties(editor, childEntry)) {
        return true;
      }
    }
  }

  return false;
};
