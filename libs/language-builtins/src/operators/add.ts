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
import { overloadBuiltin } from '../overloadBuiltin';
import { dateOverloads } from '../dateOverloads';
import { coherceToFraction } from '../utils/coherceToFraction';
import { secondArgIsPercentage } from '../utils/secondArgIsPercentage';
import { binopFunctor } from '../utils/binopFunctor';
import type { Evaluator, FullBuiltinSpec, Functor } from '../interfaces';
import { reverseFunctor } from '../utils/reverseFunctor';

const addPrimitive = async (
  n1: Result.OneResult,
  n2: Result.OneResult,
  types: Type[]
): Promise<DeciNumber> => {
  if (secondArgIsPercentage(types)) {
    return coherceToFraction(n1).mul(coherceToFraction(n2).add(ONE));
  }

  return coherceToFraction(n1).add(coherceToFraction(n2));
};

const addValues = async (
  [n1, n2]: Value.Value[],
  types: Type[]
): Promise<Value.Value> =>
  Value.Scalar.fromValue(
    await addPrimitive(await n1.getData(), await n2.getData(), types)
  );

const unbalancedSumFunctor: Functor = async ([a, b]) => {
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

const unbalancedSumValues: Evaluator = async ([a, b], [aType, bType]) => {
  const colA = Value.getColumnLike(a);
  const types = [await aType.reduced(), bType];
  const serializedResultType = serializeType(bType);
  const bValue = await b.getData();
  return new Value.FMappedColumn(
    getResultGenerator(await colA.getData()),
    serializedResultType,
    async (value) =>
      addPrimitive(value as DeciNumber, bValue as DeciNumber, types)
  );
};

export const add: FullBuiltinSpec = {
  ...overloadBuiltin(
    '+',
    2,
    [
      {
        // Optimized version of add to add column to number
        argCount: 2,
        argCardinalities: [[2, 1]],
        functor: unbalancedSumFunctor,
        fnValues: unbalancedSumValues,
      },
      {
        // Optimized version of add to add column to number
        argCount: 2,
        argCardinalities: [[1, 2]],
        functor: reverseFunctor(unbalancedSumFunctor),
        fnValues: async (args, argTypes, utils, valueNodes) =>
          unbalancedSumValues(
            args.reverse(),
            argTypes.reverse(),
            utils,
            valueNodes.reverse()
          ),
      },
      {
        argCount: 2,
        argCardinalities: [[1, 1]],
        fnValues: addValues,
        functor: binopFunctor,
      },
      {
        argCount: 2,
        argCardinalities: [[1, 1]],
        fnValues: async ([n1, n2]) =>
          Value.Scalar.fromValue(
            String(await n1.getData()) + String(await n2.getData())
          ),
        functor: async ([a, b]) =>
          Type.combine(a.isScalar('string'), b.isScalar('string')),
      },
      ...dateOverloads['+'],
    ],
    'infix'
  ),
  argCardinalities: [
    [2, 1],
    [1, 2],
    [1, 1],
  ],
};
