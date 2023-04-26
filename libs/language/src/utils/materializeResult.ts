import { all, map } from '@decipad/generator-utils';
import { PromiseOrType } from '@decipad/utils';
import { ResultGenerator } from '../interpreter/interpreter-types';
import { OneResult } from '../result';

export const materializeResult = async (
  _result: PromiseOrType<OneResult>
): Promise<OneResult> => {
  const result = await _result;
  if (Array.isArray(result)) {
    return Promise.all(result.map(materializeResult)) as Promise<OneResult>;
  }
  if (typeof result === 'function') {
    const gen = result as ResultGenerator;
    return all(map(gen(), materializeResult));
  }
  return result;
};
