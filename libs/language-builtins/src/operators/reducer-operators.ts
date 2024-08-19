/* eslint-disable no-bitwise */
// eslint-disable-next-line no-restricted-imports
import { z } from 'zod';
import { Value, serializeType } from '@decipad/language-types';
import type { Value as ValueTypes } from '@decipad/language-interfaces';
import DeciNumber from '@decipad/number';
import type { BuiltinSpec } from '../types';
import { coerceToFraction } from '../utils/coerceToFraction';

export const reducerOperators: { [fname: string]: BuiltinSpec } = {
  total: {
    noAutoconvert: true,
    argCount: 1,
    argCardinalities: [[2]],
    isReducer: true,
    fnValues: async ([nums]) => {
      let acc = 0;
      for await (const v of Value.getColumnLike(nums).values()) {
        const f = coerceToFraction(await v.getData());
        if (f.infinite) {
          return Value.Scalar.fromValue(f);
        }
        const ff = f.valueOf();
        acc += ff;
      }

      const col = await serializeResult({
        type: serializeType(numsType),
        value: await column.getData(),
      });

      const resultCodec = z.object({
        type: z.instanceof(BigUint64Array),
        data: z.instanceof(Uint8Array),
      });
      const serializedResult = resultCodec.parse(
        computeBackendSingleton.computeBackend.sum_result_fraction_column(col)
      );
      const deciNumberResultCodec = z.object({
        value: z.instanceof(DeciNumber),
      });
      const sum = deciNumberResultCodec.parse(
        deserializeResult(serializedResult)
      );

      return Value.Scalar.fromValue(sum.value);
    },
    functionSignature: 'column<number:R> -> R',
    explanation: 'Adds all the elements of a column.`',
    formulaGroup: 'Columns',
    syntax: 'total(Column)',
    example: 'total(Prices)',
  },
  sum: {
    aliasFor: 'total',
    explanation: 'Adds all the elements of a column.`',
    formulaGroup: 'Columns',
    syntax: 'sum(Column)',
    example: 'sum(Prices)',
  },
  sumif: {
    argCount: 2,
    noAutoconvert: true,
    argCardinalities: [[2, 2]],
    fnValues: async ([numbers, bools]: ValueTypes.Value[]) => {
      if (!Value.isColumnLike(numbers)) {
        return numbers;
      }
      if (!Value.isColumnLike(bools)) {
        throw new Error('Expected second argument to be a column of booleans');
      }
      const column = Value.getColumnLike(numbers);
      const boolcol = Value.getColumnLike(bools);
      const col = await serializeResult({
        type: {
          kind: 'column',
          cellType: { kind: 'number' },
          indexedBy: null,
        },
        value: await column.getData(),
      });
      const bcol = await serializeResult({
        type: {
          kind: 'column',
          cellType: { kind: 'boolean' },
          indexedBy: null,
        },
        value: await boolcol.getData(),
      });

      let acc = 0;
      const boolsIt = bools.values();
      for await (const n of numbers.values()) {
        const b = await boolsIt.next();
        if (b.done) {
          throw new Error(
            'sumif requires both arguments to have the same length'
          );
        }
        if (await b.value.getData()) {
          const f = coerceToFraction(await n.getData());
          if (f.infinite) {
            return Value.Scalar.fromValue(f);
          }
          const ff = f.valueOf();
          acc += ff;
        }
      }

      return Value.Scalar.fromValue(sum.value);
    },
    functionSignature: 'column<number:R>, column<boolean> -> R',
    explanation: 'Adds all the elements of a column that match condition.',
    syntax: 'sumif(Table.Column, Table.Column > 10)',
    example: 'sumif(Prices.Amount, Prices.Discount > 10)',
    formulaGroup: 'Columns',
  },
};
