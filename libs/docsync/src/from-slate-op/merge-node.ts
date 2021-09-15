import { getDefined } from '@decipad/utils';
import { getParent } from '../utils/path';
import { getChildren } from '../utils/get-children';
import { getText } from '../utils/get-text';
import { cloneSyncElement } from '../utils/clone-sync-element';
import {
  ExtendedSlateMergeNodeOperation,
  SharedType,
  SyncElement,
} from '../types';

export function mergeNode(
  doc: SharedType,
  op: ExtendedSlateMergeNodeOperation
): SharedType {
  const [parent, index] = getParent(doc, op.path);

  const children = getDefined(
    getChildren(parent as SyncElement),
    'Parent of element should have children'
  );

  const prev = children.get(index - 1);
  const next = children.get(index);

  const prevText = getText(prev);
  const nextText = getText(next);

  if (prevText && nextText) {
    prevText.insert(prevText.length, nextText.toString());
  } else {
    const nextChildren = getDefined(
      getChildren(next),
      'Next element should have children'
    );
    const prevChildren = getDefined(
      getChildren(prev),
      'Prev element should have children'
    );

    const toPush = nextChildren.map(cloneSyncElement);
    prevChildren.push(toPush);
  }

  children.delete(index, 1);
  return doc;
}
