import { AnyElement, Text, ELEMENT_SMART_REF } from '@decipad/editor-types';
import { getNodeString, isElement } from '@udecode/plate';

export const getCodeNoteString = (node: AnyElement | Text): string => {
  if (isElement(node)) {
    if (node.type === ELEMENT_SMART_REF) {
      return node.lastSeenVariableName ?? getNodeString(node);
    }
    return node.children.map(getCodeNoteString).join('');
  }
  return getNodeString(node);
};
