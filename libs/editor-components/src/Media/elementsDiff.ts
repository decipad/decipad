import { DrawElements, ConcurrentDrawElements } from '@decipad/editor-types';
import { dequal } from 'dequal';
import { mutator } from './mutator';

export type ElementMutator = (elem: ConcurrentDrawElements) => void;

interface ElementsDiff {
  added: DrawElements;
  removed: Array<number>;
  changed: Array<ElementMutator>;
}

export const elementsDiff = (
  original: DrawElements,
  current: DrawElements
): ElementsDiff => {
  const added: DrawElements = [];
  const removed: Array<number> = [];
  const changed: ElementMutator[] = [];

  let originalIndex = -1;
  for (const oElem of original) {
    originalIndex += 1;
    for (const cElem of current) {
      let found = false;
      if (oElem.id === cElem.id) {
        found = true;
        if (!dequal(oElem, cElem)) {
          changed.push(mutator(oElem, cElem));
        }
        break;
      }
      if (!found) {
        removed.push(originalIndex);
      }
    }
  }
  for (const cElem of current) {
    let found = false;
    for (const oElem of original) {
      if (oElem.id === cElem.id) {
        found = true;
        break;
      }
    }
    if (!found) {
      added.push(cElem);
    }
  }

  return { added, removed, changed };
};
