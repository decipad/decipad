import type DeciNumber from '@decipad/number';
import { ONE } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import type { Result } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import {
  Type,
  Value,
  buildType,
  getResultGenerator,
  serializeType,
} from '@decipad/language-types';
import { coherceToFraction } from '../utils/coherceToFraction';
import { binopFunctor } from '../utils/binopFunctor';
import { overloadBuiltin } from '../overloadBuiltin';
import { secondArgIsPercentage } from '../utils/secondArgIsPercentage';
import { dateOverloads } from '../dateOverloads';
import type { FullBuiltinSpec, Evaluator, Functor } from '../interfaces';
import { reverseFunctor } from '../utils/reverseFunctor';
import { reverseEvaluator } from '../utils/reverseEvaluator';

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

const unbalancedSubtractFunctor: Functor = async ([a, b]) => {
  // here the first arg is a column and the second is a number
  return (
    await Type.combine(
      (
        await (await (await a.isColumn()).reduced()).isScalar('number')
      ).sameAs(b),
      b.isScalar('number')
    )
  ).mapType((t) => {
    return buildType.column(t);
  });
};

const unbalancedSubtractValues: Evaluator = async ([a, b], [aType, bType]) => {
  // here the first arg is a column and the second is a number
  const colA = Value.getColumnLike(a);
  const types = [await aType.reduced(), bType];
  const serializedResultType = serializeType(bType);
  const bValue = await b.getData();
  return new Value.FMappedColumn(
    getResultGenerator(await colA.getData()),
    serializedResultType,
    async (value) => subtractPrimitive(value, bValue, types)
  );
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
        // Optimized version of add to add column to number
        argCount: 2,
        argCardinalities: [[2, 1]],
        functor: unbalancedSubtractFunctor,
        fnValues: unbalancedSubtractValues,
      },
      {
        // Optimized version of add to add column to number
        argCount: 2,
        argCardinalities: [[1, 2]],
        functor: reverseFunctor(unbalancedSubtractFunctor),
        fnValues: reverseEvaluator(unbalancedSubtractValues),
      },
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
  argCardinalities: [
    [2, 1],
    [1, 2],
    [1, 1],
  ],
};
