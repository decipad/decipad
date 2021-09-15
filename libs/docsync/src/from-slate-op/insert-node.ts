import { getDefined } from '@decipad/utils';
import { getParent } from '../utils/path';
import { toSync } from '../utils/to-sync';
import { getChildren } from '../utils/get-children';
import { getText } from '../utils/get-text';
import {
  ExtendedSlateInsertNodeOperation,
  SharedType,
  SyncElement,
} from '../types';

export default function insertNode(
  doc: SharedType,
  op: ExtendedSlateInsertNodeOperation
): SharedType {
  const [parent, index] = getParent(doc, op.path);

  const children = getDefined(
    getChildren(parent as SyncElement),
    'cannot apply insert node operation to text node'
  );
  if (getText(parent as SyncElement) !== undefined || !children) {
    throw new TypeError("Can't insert node into text node");
  }

  children.insert(index, [toSync(op.node)]);
  return doc;
}
