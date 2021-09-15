import { Array as YArray } from 'yjs';
import { SyncElement } from '../types';

export function getChildren(
  element: SyncElement | undefined
): YArray<SyncElement> | undefined {
  if (element instanceof YArray) {
    return element;
  }
  return element?.get('children');
}
