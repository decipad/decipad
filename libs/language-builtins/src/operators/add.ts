import type { DeciNumberBase } from '@decipad/number';
import { ONE, DeciNumber } from '@decipad/number';
import type { Result } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { Type, Value, serializeType, buildType } from '@decipad/language-types';
import { overloadBuiltin } from '../overloadBuiltin';
import { dateOverloads } from '../dateOverloads';
import { coerceToFraction } from '../utils/coerceToFraction';
import { secondArgIsPercentage } from '../utils/secondArgIsPercentage';
import type { FullBuiltinSpec } from '../types';
import {
  computeBackendSingleton,
  serializeResult,
  deserializeResult,
} from '@decipad/compute-backend-js';

const addPrimitive = async (
  n1: Result.OneResult,
  n2: Result.OneResult,
  types: Type[]
): Promise<DeciNumberBase> => {
  if (secondArgIsPercentage(types)) {
    return coerceToFraction(n1).mul(coerceToFraction(n2).add(ONE));
  }

  return coerceToFraction(n1).add(coerceToFraction(n2));
};
/*
(result) => {
          return Value.LeanColumn.fromGeneratorAndType(getResultGenerator(result.value), result.type, result.meta)
        },
*/
export const add: FullBuiltinSpec = overloadBuiltin(
  '+',
  2,
  [
    {
      argCount: 2,
      argCardinalities: [[1, 1]],
      functorNoAutomap: async ([a, b]) => {
        return (await a.isScalar('number')).sameAs(b.isScalar('number'));
      },
      fnValuesNoAutomap: async ([a, b], [aType, bType]) => {
        const aSer = await serializeResult({
          type: serializeType(aType),
          value: await a.getData(),
        });
        const bSer = await serializeResult({
          type: serializeType(bType),
          value: await b.getData(),
        });

        const addRes = computeBackendSingleton.computeBackend.add_results(
          aSer,
          bSer
        );

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const deserializedResult = deserializeResult(addRes as any);

        return Value.Scalar.fromValue(deserializedResult.value as DeciNumber);
      },
    },
    {
      argCount: 2,
      argCardinalities: [
        [2, 2],
        [2, 1],
        [1, 2],
      ],
      functor: async ([a, b]) =>
        Type.combine(
          a.isColumn(),
          b.isColumn(),
          (
            await (await a.reducedToLowest()).sameAs(b.reducedToLowest())
          ).mapType((t) => buildType.column(t, a.indexedBy ?? b.indexedBy))
        ),
      fnValues: async ([a, b], [aType, bType]) => {
        console.log('Add fnValues', a, b);
        const aSer = await serializeResult({
          type: serializeType(aType),
          value: await a.getData(),
        });
        const bSer = await serializeResult({
          type: serializeType(bType),
          value: await b.getData(),
        });

        const addCol = computeBackendSingleton.computeBackend.add_results(
          aSer,
          bSer
        );

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const deserializedResult = deserializeResult(addCol as any);
        console.log('Deserialized result: ');
        console.log(deserializedResult);
        return Value.LeanColumn.fromGeneratorAndType(
          deserializedResult.value as Result.ResultGenerator,
          deserializedResult.type,
          deserializedResult.meta
        );
      },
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
);
