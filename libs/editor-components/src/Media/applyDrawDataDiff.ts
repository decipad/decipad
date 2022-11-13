import { ConcurrentDrawElements, DrawElements } from '@decipad/editor-types';
import { elementsDiff } from './elementsDiff';
import { toSyncElement } from './toSyncElement';

export const applyDrawDataDiff =
  (elements: ConcurrentDrawElements) =>
  (oldElements: DrawElements, newElements: DrawElements): void => {
    const { added, removed, changed } = elementsDiff(oldElements, newElements);
    for (const a of added) {
      elements.push([toSyncElement(a)]);
    }
    for (const r of removed) {
      elements.delete(r, 1);
    }
    for (const change of changed) {
      change(elements);
    }
  };
