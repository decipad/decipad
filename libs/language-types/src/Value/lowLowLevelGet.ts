import { getDefined } from '@decipad/utils';
import { isColumnLike } from './ColumnLike';
import type { OneResult } from '../Result';
import { isLowLevelMinimalTensor } from '../utils/isLowLevelMinimalTensor';

export async function lowLowLevelGet(
  valueHere: OneResult | undefined,
  keys: number[]
): Promise<OneResult> {
  if (isColumnLike(valueHere)) {
    return isLowLevelMinimalTensor(valueHere)
      ? valueHere.lowLowLevelGet(...keys)
      : (await valueHere.lowLevelGet(...keys)).getData();
  } else if (keys.length) {
    throw new Error('panic: lowLevelGet called with too many coordinates');
  } else {
    return getDefined(
      await valueHere,
      'panic: lowLevelGet called with undefined value'
    );
  }
}
