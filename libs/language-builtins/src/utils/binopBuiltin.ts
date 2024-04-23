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
import type DeciNumber from '@decipad/number';
import type { Evaluator, FullBuiltinSpec, Functor } from '../interfaces';
import { reverseFunctor } from './reverseFunctor';
import { reverseEvaluator } from './reverseEvaluator';

export type BinopPrimitive = (
  n1: Result.OneResult,
  n2: Result.OneResult,
  types: Type[]
) => Promise<DeciNumber | boolean | string>;

interface BinopNumericBuiltinProps {
  primitive: BinopPrimitive;
  scalarType: 'number' | 'string' | 'boolean';
}

export const binopBuiltin = ({
  primitive,
  scalarType,
}: BinopNumericBuiltinProps): FullBuiltinSpec[] => {
  const unbalancedFunctor: Functor = async ([a, b]) => {
    // here the first arg is a column and the second is a number
    return (
      await Type.combine(
        (
          await (await (await a.isColumn()).reduced()).isScalar(scalarType)
        ).sameAs(b),
        b.isScalar('number')
      )
    ).mapType((t) => {
      return buildType.column(t);
    });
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
      async (value) => primitive(value, bValue, types)
    );
  };

  const binopFunctor = async ([a, b]: Type[]) =>
    Type.combine(a.isScalar(scalarType), b.sameAs(a));

  const applyValues = async (
    [n1, n2]: Value.Value[],
    types: Type[]
  ): Promise<Value.Value> =>
    Value.Scalar.fromValue(
      await primitive(await n1.getData(), await n2.getData(), types)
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
      functor: binopFunctor,
    },
  ];
};
