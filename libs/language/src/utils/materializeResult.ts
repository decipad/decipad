import { PromiseOrType } from '@decipad/utils';
import { Result } from '../result';
import { materializeOneResult } from './materializeOneResult';

export const materializeResult = async <T extends Result>(
  _result: PromiseOrType<T>
): Promise<T> => {
  const result = await _result;
  return {
    ...result,
    value:
      result.value != null ? await materializeOneResult(result.value) : null,
  };
};
