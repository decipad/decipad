import { DrawElements, ConcurrentDrawElement } from '@decipad/editor-types';
import { Array as YArray, Map as YMap } from 'yjs';

const toSync = <T>(v: T): YArray<T> | YMap<T> | T => {
  if (Array.isArray(v)) {
    return YArray.from(v.map(toSync));
  }
  if (typeof v === 'object' && v != null) {
    return new YMap(
      Object.entries(v).map(([key, value]) => [key, toSync(value)])
    );
  }
  return v;
};

export const toSyncElement = (
  elem: DrawElements[number]
): ConcurrentDrawElement => {
  return new YMap(
    Object.entries(elem).map(([key, value]) => [key, toSync(value)])
  );
};
