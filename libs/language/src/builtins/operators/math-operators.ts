/* eslint-disable no-underscore-dangle */
import produce from 'immer';
import DeciNumber, { N, ZERO, ONE, TWO } from '@decipad/number';
import { getDefined, zip } from '@decipad/utils';
import { RuntimeError, Realm } from '../../interpreter';
import { getInstanceof, multiplyMultipliers } from '../../utils';
import { InferError, Type, build as t } from '../../type';
import {
  fromJS,
  Scalar,
  Value,
  isColumnLike,
  NumberValue,
  compare,
} from '../../value';
import { AST } from '../../parser';
import { overloadBuiltin } from '../overloadBuiltin';
import { dateOverloads } from '../dateOverloads';
import { BuiltinSpec } from '../interfaces';
import { Context } from '../../infer';

import { simpleExpressionEvaluate } from '../../interpreter/simple-expression-evaluate';

const binopFunctor = ([a, b]: Type[]) =>
  Type.combine(a.isScalar('number'), b.sameAs(a));

const removeUnit = produce((t: Type) => {
  if (t.type === 'number') t.unit = null;
});

const exponentiationFunctor = (
  [a, b]: Type[],
  values?: AST.Expression[],
  context?: Context
) => {
  const bValue = getDefined(values?.[1]);
  const ctx = getDefined(context, 'context should be defined');

  let u: DeciNumber;
  if (a.unit && a.unit.length > 0) {
    const realm = new Realm(ctx);
    try {
      u = simpleExpressionEvaluate(realm, bValue).getData();
    } catch (err) {
      if (err instanceof InferError) {
        return t.impossible(err);
      } else {
        throw err;
      }
    }
    return binopFunctor([a, removeUnit(b)]).mapType(
      produce((arg1) => {
        for (const unit of arg1.unit ?? []) {
          unit.exp = (unit.exp || N(1)).mul(u);
        }
      })
    );
  } else {
    return binopFunctor([a, removeUnit(b)]);
  }
};

const roundFunctor: BuiltinSpec['functor'] = ([
  n,
  decimalPrecision = t.number(),
]) => Type.combine(decimalPrecision.isScalar('number'), n.isScalar('number'));

const roundWrap = (
  round: (f: DeciNumber, decimalPrecisionValue: number) => DeciNumber
): BuiltinSpec['fn'] => {
  return ([nValue, decimalPrecisionValue], [type] = []) => {
    const n = getInstanceof(nValue, DeciNumber);
    const multiplier = multiplyMultipliers(type.unit);
    const decimalPrecision = decimalPrecisionValue
      ? getInstanceof(decimalPrecisionValue, DeciNumber)
      : ZERO;
    if (decimalPrecision.compare(N(100)) > 0) {
      throw new RuntimeError('round: decimal precision must be < 100');
    }
    // in order for the round function to round at the correct precision, we need to first divide by
    // the unit multiplier, do the rouding, and *then* multiply by it at the end.
    return round(n.div(multiplier), decimalPrecision.valueOf()).mul(multiplier);
  };
};

const firstArgumentReducedFunctor = ([t]: Type[]) => t.reduced();

const coherceToFraction = (value: unknown): DeciNumber => {
  return getInstanceof(value, DeciNumber);
};

const max = ([value]: Value[]): Value => {
  let max: Value | undefined;
  if (!isColumnLike(value)) {
    return value;
  }
  for (let i = 0; i < value.rowCount; i += 1) {
    const cellValue = value.atIndex(i);
    if (max) {
      if (compare(cellValue, max) > 0) {
        max = cellValue;
      }
    } else {
      max = cellValue;
    }
  }
  if (max == null) {
    throw new RuntimeError('max: no elements');
  }
  return max;
};

const min = ([value]: Value[]): Value => {
  let min: Value | undefined;
  if (!isColumnLike(value)) {
    return value;
  }
  for (let i = 0; i < value.rowCount; i += 1) {
    const cellValue = value.atIndex(i);
    if (min) {
      if (compare(cellValue, min) < 0) {
        min = cellValue;
      }
    } else {
      min = cellValue;
    }
  }
  if (min == null) {
    throw new RuntimeError('min: no elements');
  }
  return min;
};

const average = ([value]: Value[]): Value => {
  const fractions = (value.getData() as DeciNumber[]).map(coherceToFraction);
  if (fractions.length === 0) {
    throw new RuntimeError('average needs at least one element');
  }
  return fromJS(
    fractions.reduce((acc, n) => acc.add(n), ZERO).div(N(fractions.length))
  );
};

const median = ([value]: Value[]): Value => {
  const fractions = (value.getData() as DeciNumber[]).map(coherceToFraction);
  if (fractions.length === 0) {
    throw new RuntimeError('median needs at least one element');
  }
  const sortedValues = fractions.sort((f1, f2) => f1.compare(f2));
  const { length } = sortedValues;
  const rightCenterPos = Math.floor(length / 2);
  const rightCenter = sortedValues[rightCenterPos];
  if (length % 2 === 1) {
    return fromJS(rightCenter);
  }
  const leftCenter = sortedValues[rightCenterPos - 1];
  return fromJS(leftCenter.add(rightCenter).div(TWO));
};

const secondArgIsPercentage = (types?: Type[]) =>
  types?.[0].numberFormat == null && types?.[1].numberFormat === 'percentage';

export const mathOperators: Record<string, BuiltinSpec> = {
  abs: {
    argCount: 1,
    noAutoconvert: true,
    fn: ([n]) => Math.abs(n as number),
    functionSignature: 'number:R -> R',
    explanation: 'Absolute value of a number.',
    formulaGroup: 'Numbers',
    syntax: 'abs(Number)',
    example: 'abs(-$300)',
  },
  round: {
    argCount: [1, 2],
    noAutoconvert: true,
    functor: roundFunctor,
    fn: roundWrap((n: DeciNumber, decimalPlaces: number) =>
      n.round(decimalPlaces)
    ),
    explanation: 'Rounds a number.',
    formulaGroup: 'Numbers',
    syntax: 'round(Number, [Precision])',
    example: 'round(3.145) \nround(3.145, 2)',
  },
  roundup: {
    argCount: [1, 2],
    noAutoconvert: true,
    functor: roundFunctor,
    fn: roundWrap((n: DeciNumber, decimalPlaces: number) =>
      n.ceil(decimalPlaces)
    ),
    explanation: 'Rounds a number up.',
    formulaGroup: 'Numbers',
    syntax: 'roundup(Number, [Precision])',
    example: 'roundup(3.145) \nroundup(3.145, 2)',
  },
  ceil: {
    aliasFor: 'roundup',
  },
  rounddown: {
    argCount: [1, 2],
    noAutoconvert: true,
    functor: roundFunctor,
    fn: roundWrap((n: DeciNumber, decimalPlaces: number) =>
      n.floor(decimalPlaces)
    ),
    explanation: 'Rounds a number down.',
    formulaGroup: 'Numbers',
    syntax: 'roundown(Number, [Precision])',
    example: 'roundown(3.145) \nroundown(3.145, 2)',
  },
  floor: {
    aliasFor: 'rounddown',
    explanation: 'Rounds a number down.',
    formulaGroup: 'Numbers',
    syntax: 'floor(Number, [Precision])',
    example: 'floor(3.145) \nfloor(3.145, 2)',
  },
  max: {
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    functor: firstArgumentReducedFunctor,
    fnValues: max,
    explanation: 'Maximum value of a column.',
    syntax: 'max(Table.Column)',
    formulaGroup: 'Columns',
    example: 'max(Prices.Discount)',
  },
  min: {
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    functor: firstArgumentReducedFunctor,
    fnValues: min,
    explanation: 'Minimum value of a column.',
    syntax: 'min(Table.Column)',
    example: 'min(Prices.Discount)',
    formulaGroup: 'Columns',
  },
  average: {
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    fnValues: average,
    functionSignature: 'column<R> -> R',
    explanation: 'Average of a column.',
    syntax: 'average(Table.Column)',
    example: 'average(Prices.Discount)',
    formulaGroup: 'Columns',
  },
  avg: {
    aliasFor: 'average',
    explanation: 'Average of a column.',
    syntax: 'avg(Table.Column)',
    example: 'avg(Prices.Discount)',
    formulaGroup: 'Columns',
  },
  mean: {
    aliasFor: 'average',
    explanation: 'Average of a column.',
    syntax: 'mean(Table.Column)',
    example: 'mean(Prices.Discount)',
    formulaGroup: 'Columns',
  },
  averageif: {
    argCount: 2,
    noAutoconvert: true,
    argCardinalities: [2, 2],
    fnValues: ([_numbers, _bools]: Value[]) => {
      const numbers = _numbers.getData() as DeciNumber[];
      const bools = _bools.getData() as boolean[];
      if (numbers.length === 0) {
        throw new RuntimeError(
          'average: cannot compute average on zero elements'
        );
      }

      let count = ZERO;
      let sum = N(0);

      for (const [bool, num] of zip(bools, numbers)) {
        if (bool) {
          count = count.add(ONE);
          sum = sum.add(num);
        }
      }

      return fromJS(sum.div(count));
    },
    functor: ([numbers, booleans]) =>
      Type.combine(
        booleans.reduced().isScalar('boolean'),
        numbers.reduced().isScalar('number')
      ),
    explanation: 'Averages all the elements of a column that match condition.',
    formulaGroup: 'Columns',
    syntax: 'avgif(Column)',
    example: 'avgif(Sales.Prices >= $100)',
  },
  avgif: { aliasFor: 'averageif' },
  meanif: { aliasFor: 'averageif' },
  median: {
    argCount: 1,
    argCardinalities: [2],
    isReducer: true,
    fnValues: median,
    functionSignature: 'column<R> -> R',
    explanation: 'Median of a column.',
    syntax: 'median(Table.Column)',
    formulaGroup: 'Columns',
    example: 'median(Prices.Discount)',
  },
  sqrt: {
    argCount: 1,
    fn: ([n]) => {
      let result: DeciNumber | undefined;
      try {
        result = getInstanceof(n, DeciNumber).pow(N(1, 2));
      } catch (err) {
        console.error(err);
      }
      if (result == null) {
        // TODO: fraction.js gives us a null result when the result is non-rational
        // TODO: this is an approximation, so we should warn the user
        const nonRationalResult = n.valueOf() ** 0.5;
        if (Number.isNaN(nonRationalResult)) {
          throw new RuntimeError(
            `square root of ${n.toString()} is not a number`
          );
        }
        result = N(nonRationalResult);
      }
      return result;
    },
    functor: ([n]) => Type.combine(n.isScalar('number'), n.divideUnit(2)),
    explanation: 'Square root of your number.',
    formulaGroup: 'Numbers',
    syntax: 'sqrt(Number)',
    example: 'sqrt(9ft)',
  },
  ln: {
    argCount: 1,
    noAutoconvert: true,
    fn: ([n]) => Math.log(n),
    functionSignature: 'number:R -> R',
    explanation: 'Natural logarithmic of a number.',
    formulaGroup: 'Numbers',
    syntax: 'ln(Number)',
    example: 'ln(1)',
  },
  factorial: {
    argCount: 1,
    fnValues: (() => {
      const lookupTable = Array(100_000);

      return ([n]) => {
        const frac = getInstanceof(n.getData(), DeciNumber);

        if (frac.compare(ZERO) < 0) {
          throw new RuntimeError(
            'factorial() requires a positive number or zero'
          );
        }

        if (frac.compare(N(100000)) > 0) {
          throw new RuntimeError('factorial() number too large');
        }

        if (frac.compare(TWO) < 0) {
          return new NumberValue(ONE);
        }

        if (frac.valueOf() !== Math.round(frac.valueOf())) {
          throw new RuntimeError('factorial() number not an integer');
        }

        if (lookupTable[frac.valueOf()]) {
          return new NumberValue(N(lookupTable[frac.valueOf()]));
        }

        let i = BigInt(frac.valueOf() - 1);
        let fact = BigInt(frac.valueOf());
        for (; i >= 1; i--) {
          fact *= i;
        }

        lookupTable[frac.valueOf()] = fact;

        return new NumberValue(N(fact));
      };
    })(),
    functor: ([n]) => n,
    explanation: 'Factorial of a number.',
    syntax: 'factorial(Number)',
    example: 'factorial(5)',
    formulaGroup: 'Numbers',
  },
  '+': overloadBuiltin(
    '+',
    2,
    [
      {
        argTypes: ['number', 'number'],
        fnValues: ([n1, n2], types) => {
          if (secondArgIsPercentage(types)) {
            return Scalar.fromValue(
              (n1.getData() as DeciNumber).mul(
                (n2.getData() as DeciNumber).add(ONE)
              )
            );
          }

          return Scalar.fromValue(
            (n1.getData() as DeciNumber).add(n2.getData() as DeciNumber)
          );
        },
        functor: binopFunctor,
      },
      {
        argTypes: ['string', 'string'],
        fnValues: ([n1, n2]) =>
          Scalar.fromValue(String(n1.getData()) + String(n2.getData())),
        functor: ([a, b]) =>
          Type.combine(a.isScalar('string'), b.isScalar('string')),
      },
      ...dateOverloads['+'],
    ],
    'infix'
  ),
  '-': overloadBuiltin(
    '-',
    2,
    [
      {
        argTypes: ['number', 'number'],
        fnValues: ([a, b], types) => {
          if (secondArgIsPercentage(types)) {
            return Scalar.fromValue(
              (a.getData() as DeciNumber).mul(
                ONE.sub(b.getData() as DeciNumber)
              )
            );
          }

          return Scalar.fromValue(
            (a.getData() as DeciNumber).sub(b.getData() as DeciNumber)
          );
        },
        functor: binopFunctor,
      },
      ...dateOverloads['-'],
    ],
    'infix'
  ),
  'unary-': {
    argCount: 1,
    noAutoconvert: true,
    fn: ([a]) => a.neg(),
    functionSignature: 'number:R -> R',
    operatorKind: 'prefix',
  },
  '*': {
    argCount: 2,
    fn: ([a, b]) => getInstanceof(a, DeciNumber).mul(b),
    functor: ([a, b]) =>
      Type.combine(
        a.isScalar('number'),
        b.isScalar('number'),
        a.sharePercentage(b).multiplyUnit(b.unit)
      ),
    operatorKind: 'infix',
  },
  // this is added when we use implicit multiplication instead of '*'
  // there is a separate function because this way we can tell it apart from '*'
  'implicit*': {
    aliasFor: '*',
    operatorKind: 'prefix',
  },
  for: {
    aliasFor: '*',
    operatorKind: 'infix',
  },
  '/': {
    argCount: 2,
    fn: ([a, b]) => getInstanceof(a, DeciNumber).div(b),
    functor: ([a, b]) =>
      Type.combine(
        a.isScalar('number'),
        b.isScalar('number'),
        a.sharePercentage(b).divideUnit(b.unit)
      ),
    operatorKind: 'infix',
  },
  per: {
    aliasFor: '/',
    operatorKind: 'infix',
  },
  mod: {
    argCount: 2,
    fn: ([a, b]) => a.mod(b),
    functor: binopFunctor,
    operatorKind: 'infix',
    explanation: 'Remainder when dividing.',
    formulaGroup: 'Numbers',
    syntax: 'Number mod Number',
    example: '5 mod 2',
  },
  modulo: {
    aliasFor: 'mod',
    operatorKind: 'infix',
    explanation: 'Remainder when dividing.',
    formulaGroup: 'Numbers',
    syntax: 'Number modulo Number',
    example: '5 modulo 2',
  },
  '**': {
    argCount: 2,
    fn: ([a, b]) => getInstanceof(a, DeciNumber).pow(b),
    noAutoconvert: true,
    absoluteNumberInput: true,
    functor: exponentiationFunctor,
    operatorKind: 'infix',
  },
  '^': {
    aliasFor: '**',
  },
  smooth: {
    hidden: true,
    argCount: 2,
    fn: () => 69,
    functor: () => t.number(),
  },
};
