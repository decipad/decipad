import { MutableRefObject } from 'react';
import { MyNode } from '@decipad/editor-types';

export const resolveNode = <T extends MyNode>(
  e: T | MutableRefObject<T>
): T => {
  if ('current' in e) {
    return (e as MutableRefObject<T>).current;
  }
  return e as T;
};
