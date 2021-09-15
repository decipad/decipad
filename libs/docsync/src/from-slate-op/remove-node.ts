import { getDefined } from '@decipad/utils';
import { getParent } from '../utils/path';
import { getChildren } from '../utils/get-children';
import { getText } from '../utils/get-text';
import {
  ExtendedSlateRemoveNodeOperation,
  SharedType,
  SyncElement,
} from '../types';

export function removeNode(
  doc: SharedType,
  op: ExtendedSlateRemoveNodeOperation
): SharedType {
  const [parent, index] = getParent(doc, op.path);

  getDefined(
    getText(parent as SyncElement),
    "Can't remove node from text node"
  );

  const children = getDefined(
    getChildren(parent as SyncElement),
    'Parent should have children'
  );
  children.delete(index);

  return doc;
}
