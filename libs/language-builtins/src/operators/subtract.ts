import type DeciNumber from '@decipad/number';
import { ONE } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import type { Result, Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { coherceToFraction } from '../utils/coherceToFraction';
import { binopFunctor } from '../utils/binopFunctor';
import { overloadBuiltin } from '../overloadBuiltin';
import { secondArgIsPercentage } from '../utils/secondArgIsPercentage';
import { dateOverloads } from '../dateOverloads';
import type { FullBuiltinSpec } from '../interfaces';

const subtractPrimitive = async (
  n1: Result.OneResult,
  n2: Result.OneResult,
  types: Type[]
): Promise<DeciNumber> => {
  if (secondArgIsPercentage(types)) {
    return coherceToFraction(n1).mul(ONE.sub(coherceToFraction(n2)));
  }

  return coherceToFraction(n1).sub(coherceToFraction(n2));
};

const subtractValues = async (
  [n1, n2]: Value.Value[],
  types: Type[]
): Promise<Value.Value> =>
  Value.Scalar.fromValue(
    await subtractPrimitive(await n1.getData(), await n2.getData(), types)
  );

export const subtract: FullBuiltinSpec = {
  ...overloadBuiltin(
    '-',
    2,
    [
      {
        argCount: 2,
        argCardinalities: [[1, 1]],
        fnValues: subtractValues,
        functor: binopFunctor,
      },
      ...dateOverloads['-'],
    ],
    'infix'
  ),
  argCardinalities: [[1, 1]],
};
