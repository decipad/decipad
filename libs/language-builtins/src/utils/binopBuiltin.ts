// eslint-disable-next-line no-restricted-imports
import type { Result, Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import {
  Value,
  buildType,
  getResultGenerator,
  serializeType,
} from '@decipad/language-types';
import type DeciNumber from '@decipad/number';
import type { PromiseOrType } from '@decipad/utils';
import type { Evaluator, FullBuiltinSpec, Functor } from '../interfaces';
import { reverseFunctor } from './reverseFunctor';
import { reverseEvaluator } from './reverseEvaluator';

export type BinopPrimitiveEval = (
  n1: Result.OneResult,
  n2: Result.OneResult,
  types: Type[]
) => PromiseOrType<DeciNumber | boolean | string>;

interface BinopNumericBuiltinProps {
  primitiveEval: BinopPrimitiveEval;
  primitiveFunctor: Functor;
}

export const binopBuiltin = ({
  primitiveFunctor,
  primitiveEval,
}: BinopNumericBuiltinProps): FullBuiltinSpec[] => {
  const unbalancedFunctor: Functor = async ([a, b], ...rest) => {
    // here the first arg is a column and the second is a number
    const newTypes = [await (await a.isColumn()).reduced(), b];
    return (await primitiveFunctor(newTypes, ...rest)).mapType((t) =>
      buildType.column(t)
    );
  };

  const unbalancedValues: Evaluator = async ([a, b], [aType, bType]) => {
    // here the first arg is a column and the second is a number
    const colA = Value.getColumnLike(a);
    const types = [await aType.reduced(), bType];
    const serializedResultType = serializeType(bType);
    const bValue = await b.getData();
    return new Value.FMappedColumn(
      getResultGenerator(await colA.getData()),
      serializedResultType,
      async (value) => primitiveEval(value, bValue, types)
    );
  };

  const applyValues = async (
    [n1, n2]: Value.Value[],
    types: Type[]
  ): Promise<Value.Value> =>
    Value.Scalar.fromValue(
      await primitiveEval(await n1.getData(), await n2.getData(), types)
    );

  return [
    {
      // Optimized version of add to add column to number
      argCount: 2,
      argCardinalities: [[2, 1]],
      functor: unbalancedFunctor,
      fnValues: unbalancedValues,
    },
    {
      // Optimized version of add to add column to number
      argCount: 2,
      argCardinalities: [[1, 2]],
      functor: reverseFunctor(unbalancedFunctor),
      fnValues: reverseEvaluator(unbalancedValues),
    },
    {
      argCount: 2,
      argCardinalities: [[1, 1]],
      fnValues: applyValues,
      functor: primitiveFunctor,
    },
  ];
};
