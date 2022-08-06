import { nanoid } from 'nanoid';
import { AnyElement, Text } from '@decipad/editor-types';
import { AnyObject, isText } from '@udecode/plate';
import produce, { Draft } from 'immer';
import { Computer } from '@decipad/computer';
import { Element } from 'slate';
import { deduplicateVarNameInBlock } from './deduplicateVarNameInBlock';
import { isElement } from './isElement';

const hasId = (n: AnyObject): n is { id: string } => {
  return n != null && 'id' in n && typeof n.id === 'string';
};

type WithId = { id: string };

function deduplicateId<T extends Element>(el: T): T & WithId {
  return produce(el, (e) => {
    if (hasId(el)) {
      (e as Draft<T & WithId>).id = nanoid();
    }
  }) as T & WithId;
}

export function clone<T extends AnyElement | Text>(
  computer: Computer,
  el: T
): T {
  if (isText(el)) {
    return el;
  }
  if (isElement(el)) {
    return deduplicateVarNameInBlock(
      computer,
      deduplicateId(
        produce(el, (e) => {
          if (Array.isArray(e.children)) {
            const children = new Array(e.children.length);
            let i = -1;
            for (const c of e.children) {
              i += 1;
              children[i] = clone(computer, c);
            }
            e.children = children;
          }
        })
      )
    );
  }

  return el;
}
