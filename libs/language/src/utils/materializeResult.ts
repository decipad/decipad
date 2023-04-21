import { all, map } from '@decipad/generator-utils';
import { ResultGenerator } from '../interpreter/interpreter-types';
import { OneResult } from '../result';

export const materializeResult = (
  result: OneResult
): OneResult | Promise<OneResult> => {
  console.log('materializeResult', JSON.stringify(result));
  if (Array.isArray(result)) {
    return result.map(materializeResult) as OneResult;
  }
  if (typeof result === 'function') {
    const gen = result as ResultGenerator;
    return all(map(gen(), materializeResult));
  }
  console.log('returning plain', result);
  return result;
};
