import type { Result } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { Type, Value, serializeType, buildType } from '@decipad/language-types';
import {
  computeBackendSingleton,
  serializeResult,
  deserializeResult,
} from '@decipad/compute-backend-js';
import DeciNumber from '@decipad/number';
import { overloadBuiltin } from '../overloadBuiltin';
import { dateOverloads } from '../dateOverloads';
import type { FullBuiltinSpec } from '../types';

const numberColumnFunctor: FullBuiltinSpec['functorNoAutomap'] = async ([
  a,
  b,
]) =>
  Type.either(
    a.isColumn(),
    b.isColumn(),
    (await (await a.reducedToLowest()).sameAs(b.reducedToLowest())).mapType(
      (t) => buildType.column(t, a.indexedBy ?? b.indexedBy)
    )
  );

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
      functorNoAutomap: numberColumnFunctor,
      fnValuesNoAutomap: async ([a, b], [aType, bType], utils) => {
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

        const returnType = await numberColumnFunctor([aType, bType], [], utils);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const deserializedResult = deserializeResult(addCol as any);
        return Value.LeanColumn.fromGeneratorAndType(
          deserializedResult.value as Result.ResultGenerator,
          serializeType(await returnType.reducedToLowest()),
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
