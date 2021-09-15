import { getDefined } from '@decipad/utils';
import { cloneSyncElement } from '../utils/clone-sync-element';
import { getParent } from '../utils/path';
import { getChildren } from '../utils/get-children';
import { getText } from '../utils/get-text';
import {
  ExtendedSlateMoveNodeOperation,
  SharedType,
  SyncElement,
} from '../types';

export function moveNode(
  doc: SharedType,
  op: ExtendedSlateMoveNodeOperation
): SharedType {
  const [from, fromIndex] = getParent(doc, op.path);
  const [to, toIndex] = getParent(doc, op.newPath);

  if (
    getText(from as SyncElement) !== undefined ||
    getText(to as SyncElement) !== undefined
  ) {
    throw new TypeError("Can't move node as child of a text node");
  }

  const fromChildren = getDefined(
    getChildren(from as SyncElement),
    'From element should not be a text node'
  );
  const toChildren = getDefined(
    getChildren(to as SyncElement),
    'To element should not be a text node'
  );

  const toMove = fromChildren.get(fromIndex);
  const toInsert = cloneSyncElement(toMove);

  fromChildren.delete(fromIndex);
  toChildren.insert(Math.min(toIndex, toChildren.length), [toInsert]);

  return doc;
}
