/* eslint-disable no-bitwise */
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import type { Value as ValueTypes } from '@decipad/language-interfaces';
import type { BuiltinSpec } from '../types';
import { coherceToFraction } from '../utils/coherceToFraction';
import { all } from '@decipad/generator-utils';
import { computeBackendSingleton } from '@decipad/compute-backend-js';

type Job = (...args: any[]) => any;
type RustResult<T> = { ok: true; result: T } | { ok: false; error: Error };

function caughtResult<T extends Job>(callback: T): RustResult<ReturnType<T>> {
  try {
    return { ok: true, result: callback() };
  } catch (e) {
    if (!(e instanceof Error)) {
      throw new Error(
        'catchedError failed because it didnt get Error instance'
      );
    }

    return { ok: false, error: e };
  }
}

export const reducerOperators: { [fname: string]: BuiltinSpec } = {
  total: {
    noAutoconvert: true,
    argCount: 1,
    argCardinalities: [[2]],
    isReducer: true,
    fnValues: async ([nums]) => {
      const wasmId = await Value.getWasmId(nums);
      const wasmRealmId = await Value.getWasmRealmId(nums);

      if (wasmId != null && wasmRealmId === 'compute-backend') {
        const sumResult = caughtResult(() =>
          computeBackendSingleton.computeBackend.sum(wasmId)
        );

        // super ugly error handling. Gotta do this better.
        if (!sumResult.ok) {
          throw sumResult.error;
        }

        return Value.Scalar.fromValue(sumResult.result);
      }

      //
      // The `all` call eats away any gains we can make in WASM land.
      // However, this is a potential start to our WASM work.
      //
      // Many improvements possible, for example we often get `Column`,
      // instead of `LeanColumn` or `FMappedColumn`.
      //
      // So we could create an interface of `ConcreteValues`, which tells us
      // the value owns its own data. The we don't need to make this call.
      //

      const values = await all(Value.getColumnLike(nums).values());
      const cohersedValues = await Promise.all(
        values.map((v) => v.getData().then(coherceToFraction))
      );

      const numerators = new BigInt64Array(
        cohersedValues.map((n) => n.n).filter((n): n is bigint => n != null)
      );

      const denominators = new BigInt64Array(
        cohersedValues.map((n) => n.d).filter((n): n is bigint => n != null)
      );

      const summedValue =
        computeBackendSingleton.computeBackend.sum_from_js_frac(
          numerators,
          denominators
        );

      return Value.Scalar.fromValue(summedValue[0]);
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
          const f = coherceToFraction(await n.getData());
          if (f.infinite) {
            return Value.Scalar.fromValue(f);
          }
          const ff = f.valueOf();
          acc += ff;
        }
      }

      return Value.Scalar.fromValue(acc);
    },
    functionSignature: 'column<number:R>, column<boolean> -> R',
    explanation: 'Adds all the elements of a column that match condition.',
    syntax: 'sumif(Table.Column, Table.Column > 10)',
    example: 'sumif(Prices.Amount, Prices.Discount > 10)',
    formulaGroup: 'Columns',
  },
};
