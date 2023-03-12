import { cloneDeep } from 'lodash';
import { isElement } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { MyElement, MyNode } from '@decipad/editor-types';
import { Computer } from '@decipad/computer';
import { identity } from 'ramda';
import { deduplicateVarNameInBlock } from './deduplicateVarNameInBlock';

const traverseElements = <T extends MyElement>(
  el: T,
  t: (e: MyElement) => void
) => {
  t(el);
  for (const child of el.children) {
    if (isElement(child)) {
      traverseElements(child, t);
    }
  }
};

const cloneAndReplaceElementIds = <T extends MyElement>(
  el: T,
  transform: (e: T) => T = identity
): T => {
  const idReplacement: Array<[string, string]> = [];
  traverseElements(el, (e) => {
    if (e.id) {
      idReplacement.push([e.id, nanoid()]);
    }
  });
  let text = JSON.stringify(el);
  for (const [from, to] of idReplacement) {
    text = text.replaceAll(from, to);
  }
  return transform(JSON.parse(text));
};

const cloneElement = <T extends MyElement>(computer: Computer, el: T): T => {
  return cloneAndReplaceElementIds(el, (e) =>
    deduplicateVarNameInBlock(computer, e)
  );
};

export const clone = <T extends MyNode>(computer: Computer, node: T): T => {
  if (isElement(node)) {
    return cloneElement(computer, node) as T;
  }
  return cloneDeep(node);
};
