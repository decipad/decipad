import { getParent, getChildren } from '../utils/path';
import { cloneNode } from '../utils/clone-node';
import { toSync } from '../utils/to-sync';
import { Text } from 'automerge';

function splitNode(
  doc: SyncPadValue,
  op: ExtendedSlate.ExtendedSlateSplitNodeOperation
): SyncPadValue {
  const [parent, index]: [any, number] = getParent(doc, op.path) as [
    any,
    number
  ];

  const target = getChildren(parent)[index];
  const inject = {
    ...cloneNode(target),
    ...op.properties,
  };

  if (target.text) {
    target.text.length > op.position &&
      target.text.deleteAt(op.position, target.text.length - op.position);
    op.position && inject.text.deleteAt(0, op.position);
  } else {
    target.children.splice(op.position, target.children.length - op.position);
    op.position && inject.children.splice(0, op.position);
  }

  getChildren(parent).insertAt(index + 1, inject);

  return doc;
}

export { splitNode };
