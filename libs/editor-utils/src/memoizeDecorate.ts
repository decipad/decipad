import { MyDecorate } from '@decipad/editor-types';
import { memoize } from 'lodash';
import { getNodeString } from '@udecode/plate';

// Memoize uses the first argument to as the cache key, we don't use it in any other way.
const cacheFnByKey = memoize(<T>(_: string, fn: () => T) => fn());

export const memoizeDecorate =
  (decorate: MyDecorate): MyDecorate =>
  (...args) =>
  (entry) =>
    cacheFnByKey(getNodeString(entry[0]), () => decorate(...args)(entry));
