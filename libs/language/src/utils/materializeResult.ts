import { all, map } from '@decipad/generator-utils';
import { ResultGenerator } from '../interpreter/interpreter-types';
import { OneResult } from '../result';

export const materializeResult = (
  result: OneResult
): OneResult | Promise<OneResult> => {
  if (Array.isArray(result)) {
    return result.map(materializeResult) as OneResult;
  }
  if (typeof result === 'function') {
    const gen = result as ResultGenerator;
    return all(map(gen(), materializeResult));
  }
  return result;
};
