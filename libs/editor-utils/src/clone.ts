import { cloneDeep } from 'lodash';
import { isElement, isText } from '@udecode/plate';
import { nanoid } from 'nanoid';
import { MyElement, MyNode } from '@decipad/editor-types';
import { Computer } from '@decipad/computer';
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

const replaceElementIds = <T extends MyElement>(el: T): T => {
  const idReplacement: Array<[string, string]> = [];
  traverseElements(el, (e) => {
    idReplacement.push([e.id, nanoid()]);
  });
  let text = JSON.stringify(el);
  for (const [from, to] of idReplacement) {
    text = text.replaceAll(from, to);
  }
  return JSON.parse(text);
};

const cloneElement = <T extends MyElement>(computer: Computer, el: T): T => {
  return deduplicateVarNameInBlock(computer, replaceElementIds(cloneDeep(el)));
};

export const clone = <T extends MyNode>(computer: Computer, node: T): T => {
  if (isText(node)) {
    return cloneDeep(node);
  }
  if (isElement(node)) {
    return cloneElement(computer, node) as T;
  }
  return cloneDeep(node);
};
