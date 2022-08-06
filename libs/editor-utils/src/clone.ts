import { nanoid } from 'nanoid';
import { BlockElement, Text } from '@decipad/editor-types';
import { AnyObject, isElement, isText, TDescendant } from '@udecode/plate';
import produce from 'immer';

const hasId = (n: AnyObject): n is { id: string } => {
  return n != null && 'id' in n && typeof n.id === 'string';
};

export function clone<T extends BlockElement | Text | TDescendant>(el: T): T {
  if (isText(el)) {
    return el;
  }
  if (hasId(el) && isElement(el)) {
    return produce(el, (e) => {
      if ((e as { id: string }).id) {
        e.id = nanoid();
      }
      if (e.children) {
        e.children = e.children.map((c) => clone(c));
      }
    });
  }

  return el;
}
