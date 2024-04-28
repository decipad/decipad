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
import { zip } from '@decipad/generator-utils';

export type BinopPrimitiveEval = (
  n1: Result.OneResult,
  n2: Result.OneResult,
  types: Type[]
) => PromiseOrType<DeciNumber | boolean | string>;

interface BinopNumericBuiltinProps {
  primitiveEval: BinopPrimitiveEval;
  primitiveReverseEval: BinopPrimitiveEval;
  primitiveFunctor: Functor;
  primitiveReverseFunctor: Functor;
}

const balancedFunctor =
  (primitiveFunctor: Functor): Functor =>
  async ([a, b], ...rest) => {
    // here the first arg is a column and the second is a number
    const newTypes = [
      await (await a.isColumn()).reduced(),
      await (await b.isColumn()).reduced(),
    ];
    return (await primitiveFunctor(newTypes, ...rest)).mapType(async (t) =>
      buildType.column(t, a.indexedBy)
    );
  };

const unbalancedFunctor =
  (primitiveFunctor: Functor): Functor =>
  async ([a, b], ...rest) => {
    // console.log('unbalanced functor', a, b, rest);
    // here the first arg is a column and the second is a number
    const newTypes = [await (await a.isColumn()).reduced(), b];
    return (await primitiveFunctor(newTypes, ...rest)).mapType(async (t) =>
      buildType.column(t, a.indexedBy)
    );
  };

const balancedEval =
  (primitiveEval: BinopPrimitiveEval, fName: string): Evaluator =>
  async ([a, b], [aType, bType]) => {
    // here the first arg is a column and the second is a number
    const colA = Value.getColumnLike(a);
    const genA = getResultGenerator(await colA.getData());
    const colB = Value.getColumnLike(b);
    const genB = getResultGenerator(await colB.getData());

    const zipped = (start = 0, end = Infinity) =>
      zip(genA(start, end), genB(start, end));

    const types = [await aType.reduced(), await bType.reduced()];
    const serializedResultType = serializeType(bType);
    return new Value.FMappedColumn(
      zipped,
      serializedResultType,
      async ([aValue, bValue]) => primitiveEval(aValue, bValue, types),
      `balancedEval<${fName}(${[aType, bType]
        .map(serializeType)
        .map((t) => t.kind)
        .join(', ')})>`
    );
  };

const unbalancedEval =
  (primitiveEval: BinopPrimitiveEval, fName: string): Evaluator =>
  async ([a, b], [aType, bType]) => {
    // here the first arg is a column and the second is a number
    const colA = Value.getColumnLike(a);
    const types = [await aType.reduced(), bType];
    const serializedResultType = serializeType(bType);
    const bValue = await b.getData();
    return new Value.FMappedColumn(
      getResultGenerator(await colA.getData()),
      serializedResultType,
      async (value) => primitiveEval(value, bValue, types),
      `unbalancedEval<${fName}(${[aType, bType]
        .map(serializeType)
        .map((t) => t.kind)
        .join(', ')})>`
    );
  };

export const binopBuiltin = (
  fName: string,
  {
    primitiveFunctor,
    primitiveReverseFunctor,
    primitiveEval,
    primitiveReverseEval,
  }: BinopNumericBuiltinProps
): FullBuiltinSpec[] => {
  const applyValues = async (
    [n1, n2]: Value.Value[],
    types: Type[]
  ): Promise<Value.Value> =>
    Value.Scalar.fromValue(
      await primitiveEval(await n1.getData(), await n2.getData(), types)
    );

  return [
    {
      // op(column<T>, column<T>) -> column<T>
      argCount: 2,
      argCardinalities: [[2, 2]],
      functor: balancedFunctor(primitiveFunctor),
      fnValues: balancedEval(primitiveEval, fName),
    },
    {
      // op(column<T>, T) -> column<T>
      argCount: 2,
      argCardinalities: [[2, 1]],
      functor: unbalancedFunctor(primitiveFunctor),
      fnValues: unbalancedEval(primitiveEval, fName),
    },
    {
      // op(T, column<T>) -> column<T>
      argCount: 2,
      argCardinalities: [[1, 2]],
      functor: reverseFunctor(unbalancedFunctor(primitiveReverseFunctor)),
      fnValues: reverseEvaluator(unbalancedEval(primitiveReverseEval, fName)),
    },
    {
      // op(T, T) -> T
      argCount: 2,
      argCardinalities: [[1, 1]],
      fnValues: applyValues,
      functor: primitiveFunctor,
    },
  ];
};
