import { getDefined } from '@decipad/utils';
import { one } from '@decipad/generator-utils';
import { isColumnLike, Value, ValueGenerator } from '../value';

export function lowLevelGet(
  valueHere: Value | undefined,
  keys: number[]
): ValueGenerator {
  getDefined(valueHere, 'panic: lowLevelGet called with undefined value');

  if (isColumnLike(valueHere)) {
    return valueHere.lowLevelGet(...keys);
  } else if (keys.length) {
    throw new Error('panic: lowLevelGet called with too many coordinates');
  } else {
    return one(getDefined(valueHere));
  }
}
