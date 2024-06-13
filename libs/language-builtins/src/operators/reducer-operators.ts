/* eslint-disable no-bitwise */
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import type { Value as ValueTypes } from '@decipad/language-interfaces';
import type { BuiltinSpec } from '../types';
import { coherceToFraction } from '../utils/coherceToFraction';
import { computeBackend } from 'apps/frontend/src/ComputeBackend';
import DeciNumber from '@decipad/number';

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
      debugger;

      let start = Date.now();

      const wasmId = await Value.getWasmId(nums);
      const wasmRealmId = await Value.getWasmRealmId(nums);

      if (wasmId != null && wasmRealmId === 'compute-backend') {
        const sumResult = caughtResult(() => computeBackend.sum(wasmId));

        // super ugly error handling. Gotta do this better.
        if (!sumResult.ok) {
          throw sumResult.error;
        }

        const scalarValue = Value.Scalar.fromValue(sumResult.result);

        const end = Date.now();
        console.log('Sum time taken: ', end - start);
        return scalarValue;
      }

      // const bruh = Value.getColumnLike(nums);
      //
      // const numbers: Array<number> = [];
      // for await (const v of Value.getColumnLike(nums).values()) {
      //   const f = coherceToFraction(await v.getData());
      //   numbers.push(Number(f.n! / f.d!));
      // }
      //
      // ugly, but this is very fast.
      const wasmSum = computeBackend.sum_from_js(
        new Float64Array(
          (nums._values as Array<{ value: DeciNumber }>).map((n) =>
            Number(n.value.n! / n.value.d!)
          )
        )
      );

      console.log('WASM (JS converted): ', Date.now() - start);

      start = Date.now();

      for await (const v of Value.getColumnLike(nums).values()) {
        // just go thought them
      }
      console.log('Generator generating time: ', Date.now() - start);

      start = Date.now();
      const columnLike = Value.getColumnLike(nums);
      // solve this later.
      const columnLength = nums._values.length;

      const values = await columnLike.lowLevelGet(
        ...Array(columnLength)
          .fill(0)
          .map((_, i) => i)
      );

      start = Date.now();
      let acc = 0;

      for await (const v of Value.getColumnLike(nums).values()) {
        const f = coherceToFraction(await v.getData());
        if (f.infinite) {
          return Value.Scalar.fromValue(f);
        }
        const ff = f.valueOf();
        acc += ff;
      }

      const scalarValue = Value.Scalar.fromValue(acc);

      console.log('Sum time taken: ', Date.now() - start);
      return scalarValue;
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
