import {
  ELEMENT_DROPDOWN,
  ELEMENT_VARIABLE_DEF,
  MyEditor,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { findNode, isElement } from '@udecode/plate';

function* children(editor: MyEditor, blockId: string): Iterable<string> {
  const entry = findNode(editor, { at: [], match: { id: blockId } });
  if (entry) {
    const [node] = entry;
    if (isElement(node)) {
      for (const child of node.children) {
        if (isElement(child)) {
          yield child.id;
          for (const childId of children(editor, child.id)) {
            yield childId;
          }
        }
      }
      if (
        isElementOfType(node, ELEMENT_VARIABLE_DEF) &&
        node.variant === 'dropdown'
      ) {
        // we need to take down all the artificial block ids
        const dropdown = node.children[1];
        if (isElementOfType(dropdown, ELEMENT_DROPDOWN)) {
          for (const option of dropdown.options ?? []) {
            yield option.id;
          }
        }
      }
    }
  }
}

export function* allBlockIds(
  editor: MyEditor,
  blockId: string
): Iterable<string> {
  yield blockId;
  for (const id of children(editor, blockId)) {
    yield id;
  }
}
