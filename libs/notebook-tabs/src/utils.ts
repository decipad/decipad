import {
  ELEMENT_TAB,
  ELEMENT_TITLE,
  TabElement,
  TitleElement,
} from '@decipad/editor-types';
import {
  TInsertNodeOperation,
  TOperation,
  TSelectionOperation,
} from '@udecode/plate';
import { Element, Text } from 'slate';

export type NoSelectOperations = Exclude<TOperation, TSelectionOperation>;

export function IsTitle(
  op: TOperation
): op is TInsertNodeOperation<TitleElement> {
  return (
    op.type === 'insert_node' &&
    Element.isElement(op.node) &&
    op.node.children.length === 1 &&
    Text.isText(op.node.children[0]) &&
    'type' in op.node &&
    typeof op.node.type === 'string' &&
    op.node.type === ELEMENT_TITLE
  );
}

export function IsTab(node: unknown): node is TabElement {
  return (
    Element.isElement(node) &&
    'type' in node &&
    typeof node.type === 'string' &&
    node.type === ELEMENT_TAB
  );
}

export function IsOldOperation(op: NoSelectOperations): boolean {
  return (
    op.type === 'insert_node' &&
    op.path.length === 1 &&
    op.node.type !== ELEMENT_TAB &&
    op.node.type !== ELEMENT_TITLE
  );
}
