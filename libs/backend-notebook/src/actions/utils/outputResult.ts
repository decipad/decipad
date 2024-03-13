import DeciNumber from '@decipad/number';
import { type Result } from '@decipad/remote-computer';

type OutputValue = Result.OneResult | string;

const outputValue = (value: Result.OneResult): OutputValue => {
  if (value instanceof DeciNumber) {
    return value.toString(5);
  }
  if (Array.isArray(value)) {
    return value.map(outputValue) as OutputValue;
  }
  return value;
};

export const outputResult = (result: Result.Result): Result.Result => {
  return {
    ...result,
    value: outputValue(result.value as Result.OneResult),
  } as Result.Result;
};
