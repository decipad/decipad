import { getTarget } from '../utils/path';
import {
  ExtendedSlateSetNodeOperation,
  SharedType,
  SyncElement,
} from '../types';

export function setNode(
  doc: SharedType,
  op: ExtendedSlateSetNodeOperation
): SharedType {
  const node = getTarget(doc, op.path) as SyncElement;

  Object.entries(op.newProperties).forEach(([key, value]) => {
    if (key === 'children' || key === 'text') {
      throw new Error(`Cannot set the "${key}" property of nodes!`);
    }

    node.set(key, value);
  });

  return doc;
}
