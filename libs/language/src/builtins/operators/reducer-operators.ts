import { N } from '@decipad/number';
import type { BuiltinSpec } from '../interfaces';
import {
  Scalar,
  Value,
  defaultValue,
  fromJS,
  getColumnLike,
  isColumnLike,
} from '../../value';
import { coherceToFraction } from '../../utils/coherceToFraction';
import { getDefined } from '@decipad/utils';

export const reducerOperators: { [fname: string]: BuiltinSpec } = {
  total: {
    noAutoconvert: true,
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    fnValues: async ([nums]) => {
      let accN = 0n;
      let accD = 0n;
      let accS = 1n;
      for await (const v of getColumnLike(nums).values()) {
        const f = coherceToFraction(await v.getData());
        if (f.infinite) {
          return Scalar.fromValue(f);
        }
        accN += getDefined(f.n);
        accD += getDefined(f.d);
        accS *= getDefined(f.s);
      }
      const result = N(accN).div(N(accD)).mul(N(accS));
      return Scalar.fromValue(result);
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
    argCardinalities: [2, 2],
    fnValues: async ([numbers, bools]: Value[]) => {
      if (!isColumnLike(numbers)) {
        return numbers;
      }
      if (!isColumnLike(bools)) {
        throw new Error('Expected second argument to be a column of booleans');
      }
      let accN = 0n;
      let accD = 0n;
      let accS = 1n;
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
            return Scalar.fromValue(f);
          }
          accN += getDefined(f.n);
          accD += getDefined(f.d);
          accS *= getDefined(f.s);
        }
      }
      const result = N(accN).div(N(accD)).mul(N(accS));
      return fromJS(result, defaultValue('number'));
    },
    functionSignature: 'column<number:R>, column<boolean> -> R',
    explanation: 'Adds all the elements of a column that match condition.',
    syntax: 'sumif(Table.Column, Table.Column > 10)',
    example: 'sumif(Prices.Amount, Prices.Discount > 10)',
    formulaGroup: 'Columns',
  },
};
