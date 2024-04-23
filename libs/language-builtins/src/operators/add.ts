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
import type { FullBuiltinSpec } from '../interfaces';

const sumPrimitive = async (
  n1: Result.OneResult,
  n2: Result.OneResult,
  types: Type[]
): Promise<DeciNumber> => {
  if (secondArgIsPercentage(types)) {
    return coherceToFraction(n1).mul(coherceToFraction(n2).add(ONE));
  }

  return coherceToFraction(n1).add(coherceToFraction(n2));
};

const sumValues = async (
  [n1, n2]: Value.Value[],
  types: Type[]
): Promise<Value.Value> =>
  Value.Scalar.fromValue(
    await sumPrimitive(await n1.getData(), await n2.getData(), types)
  );

export const add: FullBuiltinSpec = {
  ...overloadBuiltin(
    '+',
    2,
    [
      {
        // Optimized version of add to add column to number
        argCount: 2,
        argCardinalities: [[2, 1]],
        noAutoconvert: true,
        functor: async ([a, b]) => {
          // console.log('Here 2');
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
        },
        fnValues: async ([a, b], [aType, bType]) => {
          const colA = Value.getColumnLike(a);
          const types = [await aType.reduced(), bType];
          const serializedResultType = serializeType(bType);
          const bValue = await b.getData();
          return new Value.FMappedColumn(
            getResultGenerator(await colA.getData()),
            serializedResultType,
            async (value) =>
              sumPrimitive(value as DeciNumber, bValue as DeciNumber, types)
          );
        },
      },
      {
        argCount: 2,
        argCardinalities: [[1, 1]],
        noAutoconvert: true,
        fnValues: sumValues,
        functor: binopFunctor,
      },
      {
        argCount: 2,
        argCardinalities: [[1, 1]],
        noAutoconvert: true,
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
    [1, 1],
  ],
};
