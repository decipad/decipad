/* eslint-disable no-underscore-dangle */
import { SyncNode, SyncElement } from '@decipad/slate-yjs';
import { Path } from 'slate';
import invariant from 'tiny-invariant';
import { Item as YItem, Array as YArray, Map as YMap } from 'yjs';

function getArrayPosition(item: YItem): number {
  let i = 0;
  let c = (item.parent as YArray<SyncElement>)._start;

  while (c !== item && c !== null) {
    if (!c.deleted) {
      i += 1;
    }
    c = c.right;
  }

  return i;
}

/**
 * Returns the document path of a sync item
 *
 * @param node
 */
export function getSyncNodePath(node: SyncNode): Path {
  if (!node) {
    return [];
  }

  const { parent } = node;
  if (!parent) {
    return [];
  }

  if (parent instanceof YArray) {
    invariant(node._item, 'Parent should be associated with a item');
    return [...getSyncNodePath(parent), getArrayPosition(node._item)];
  }

  if (parent instanceof YMap) {
    return getSyncNodePath(parent);
  }

  throw new Error(`Unknown parent type ${parent}`);
}
