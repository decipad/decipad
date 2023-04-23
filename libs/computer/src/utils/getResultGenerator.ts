import { ResultGenerator } from 'libs/language/src/interpreter/interpreter-types';
import { OneResult } from 'libs/language/src/result';
import { isResultGenerator } from './isResultGenerator';

export const getResultGenerator = (v: OneResult): ResultGenerator => {
  if (!isResultGenerator(v)) {
    throw new Error('Expected result generator');
  }
  return v;
};
