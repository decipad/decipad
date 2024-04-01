import { buildResult } from '@decipad/remote-computer';
import type { Result, SerializedType } from '@decipad/language-types';
import DeciNumber from '@decipad/number';

export const tryBuildingResult = (
  value: Result.OneResult | undefined,
  maybeType: SerializedType
): Result.AnyResult | undefined => {
  console.log('tryBuildingResult', value, maybeType);
  if (value == null) {
    return undefined;
  }
  if (value instanceof DeciNumber && maybeType.kind !== 'number') {
    return buildResult({ kind: 'number', unit: [] }, value);
  }
  return buildResult(maybeType, value, false);
};
