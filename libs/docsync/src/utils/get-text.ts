import { Array as YArray, Text as YText } from 'yjs';
import { SyncElement } from '../types';

export function getText(element: SyncElement | undefined): YText | undefined {
  if (element instanceof YArray) {
    return undefined;
  }
  return element?.get('text');
}
