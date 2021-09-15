import { getDefined } from '@decipad/utils';
import { getParent } from '../utils/path';
import { getChildren } from '../utils/get-children';
import { getText } from '../utils/get-text';
import { cloneSyncElement } from '../utils/clone-sync-element';
import {
  ExtendedSlateSplitNodeOperation,
  SharedType,
  SyncNode,
  SyncElement,
} from '../types';

export function splitNode(
  doc: SharedType,
  op: ExtendedSlateSplitNodeOperation
): SharedType {
  const [parent, index]: [SyncNode, number] = getParent(doc, op.path);

  const children = getDefined(
    getChildren(parent as SyncElement),
    'Parent of node should have children'
  );

  const target = children.get(index);
  const inject = cloneSyncElement(target);
  children.insert(index + 1, [inject]);

  Object.entries(op.properties).forEach(([key, value]) =>
    inject.set(key, value)
  );

  if (getText(target)) {
    const targetText = getDefined(getText(target));
    const injectText = getDefined(getText(inject));

    if (targetText.length > op.position) {
      targetText.delete(op.position, targetText.length - op.position);
    }

    if (injectText !== undefined && op.position !== undefined) {
      injectText.delete(0, op.position);
    }
  } else {
    const targetChildren = getDefined(getChildren(target));
    const injectChildren = getDefined(getChildren(inject));

    targetChildren.delete(op.position, targetChildren.length - op.position);

    if (op.position !== undefined) {
      injectChildren.delete(0, op.position);
    }
  }

  return doc;
}
