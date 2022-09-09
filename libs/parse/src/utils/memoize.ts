import { Computer } from '@decipad/computer';
import { dequal } from 'dequal';
import mMemoize from 'micro-memoize';

const memoizeParams = {
  isEqual: dequal,
  maxSize: 10000,
};

export const memoize: typeof mMemoize = (fn, params) =>
  mMemoize(fn, { ...memoizeParams, ...params });
