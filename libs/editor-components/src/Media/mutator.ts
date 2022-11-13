import {
  DrawElements,
  ConcurrentDrawElements,
  ConcurrentDrawElement,
} from '@decipad/editor-types';
import { dequal } from 'dequal';
import { ElementMutator } from './elementsDiff';

export const mutator = (
  original: DrawElements[number],
  current: DrawElements[number]
): ElementMutator => {
  const added: Array<[string, any]> = [];
  const removed: Array<string> = [];
  const changed: Array<[string, any]> = [];

  for (const [key, value] of Object.entries(original)) {
    const newValue = current[key as keyof typeof current];
    if (value != null) {
      if (!dequal(value, newValue)) {
        changed.push([key, newValue]);
      }
    } else {
      removed.push(key);
    }
  }
  for (const key of Object.keys(current)) {
    // eslint-disable-next-line no-prototype-builtins
    if (!original.hasOwnProperty(key)) {
      added.push([key, current[key as keyof typeof current]]);
    }
  }

  return (concurrentElems: ConcurrentDrawElements) => {
    let concurrentElem: ConcurrentDrawElement | undefined;
    for (const ce of concurrentElems) {
      if ((ce.get('id') as unknown as string) === current.id) {
        concurrentElem = ce;
        break;
      }
    }
    if (!concurrentElem) {
      return;
    }

    for (const [key, value] of added) {
      concurrentElem.set(key, value);
    }
    for (const key of removed) {
      concurrentElem.delete(key);
    }
    for (const [key, value] of changed) {
      concurrentElem.set(key, value);
    }
  };
};
