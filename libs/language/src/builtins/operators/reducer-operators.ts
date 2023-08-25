/* eslint-disable no-bitwise */
import DeciNumber, { N } from '@decipad/number';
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

const ERROR_INVALID_FRACTION = 'invalid fraction found';

const ZERO = 0n;
const ONE = 1n;

const GCD = (aAbs: bigint, bAbs: bigint): bigint => {
  if (aAbs === ZERO) {
    return bAbs;
  } else if (bAbs === ZERO) {
    return aAbs;
  }

  let shift = ZERO;
  while (((aAbs | bAbs) & ONE) === ZERO) {
    aAbs >>= ONE;
    bAbs >>= ONE;
    shift++;
  }
  while ((aAbs & ONE) === ZERO) aAbs >>= ONE;
  do {
    while ((bAbs & ONE) === ZERO) bAbs >>= ONE;
    if (aAbs > bAbs) {
      const x = aAbs;
      aAbs = bAbs;
      bAbs = x;
    }
    bAbs -= aAbs;
  } while (bAbs !== ZERO);

  // rescale
  return aAbs << shift;
};

const LCM = (a: bigint, b: bigint): bigint => {
  if (a === ZERO && b === ZERO) return ZERO;
  return (a / GCD(a, b)) * b;
};

const summer = async (gen: AsyncGenerator<DeciNumber>): Promise<DeciNumber> => {
  let accN = 0n;
  let accD = 1n;
  let accS = 1n;
  console.log('START');
  const startTime = Date.now();
  let count = 0;
  for await (const f of gen) {
    count += 1;
    if (f.infinite) {
      return f;
    }
    let { n } = f;
    const { d, s } = f;
    accS *= s ?? 1n;
    if (accD === d) {
      // shortcut of denominator is the same
      accN += getDefined(n);
    } else {
      if (d == null || n == null) {
        throw new Error(ERROR_INVALID_FRACTION);
      }
      const lcm = LCM(accD, d);
      const accR = lcm / accD;
      accN *= accR;
      accD = lcm;

      const nR = lcm / d;
      n *= nR;

      accN += n;
    }
  }
  console.log('FINISHED');
  const elapsed = (Date.now() - startTime) / 1000;
  console.log(`${count / elapsed} ops per second`);
  return N(accN, accD).mul(N(accS));
};

export const reducerOperators: { [fname: string]: BuiltinSpec } = {
  total: {
    noAutoconvert: true,
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    fnValues: async ([nums]) => {
      async function* gen(): AsyncGenerator<DeciNumber> {
        for await (const v of getColumnLike(nums).values()) {
          yield coherceToFraction(await v.getData());
        }
      }
      return Scalar.fromValue(await summer(gen()));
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
