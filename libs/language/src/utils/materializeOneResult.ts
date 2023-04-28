import { all, map } from '@decipad/generator-utils';
import type { PromiseOrType } from '@decipad/utils';
import type { ResultGenerator } from '../interpreter/interpreter-types';
import type { OneResult } from '../result';

export const materializeOneResult = async (
  _result: PromiseOrType<OneResult>
): Promise<OneResult> => {
  const result = await _result;
  if (Array.isArray(result)) {
    return Promise.all(result.map(materializeOneResult)) as Promise<OneResult>;
  }
  if (typeof result === 'function') {
    const gen = result as ResultGenerator;
    return all(map(gen(), materializeOneResult));
  }
  return result;
};
