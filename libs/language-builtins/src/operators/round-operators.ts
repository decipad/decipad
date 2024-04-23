import { getInstanceof, produce } from '@decipad/utils';
import DeciNumber, { N, ZERO } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { singular } from '@decipad/language-utils';
// eslint-disable-next-line no-restricted-imports
import {
  RuntimeError,
  Time,
  Type,
  Unit,
  Unknown,
  Value,
} from '@decipad/language-types';
import { overloadBuiltin } from '../overloadBuiltin';
import type { BuiltinSpec, Evaluator, FullBuiltinSpec } from '../interfaces';

const roundNumberFunctor: FullBuiltinSpec['functor'] = async ([n, precision]) =>
  Type.combine((precision ?? n).isScalar('number'), n.isScalar('number'));

const roundDateFunctor: FullBuiltinSpec['functor'] = async ([n, precision]) =>
  (
    await Type.combine(precision?.isScalar('number') ?? n.isDate(), n.isDate())
  ).mapType((t) => {
    if (!precision.unit || precision.unit.length !== 1) {
      return t.withErrorCause(`round: invalid time unit`);
    }
    const unitName = singular(precision.unit[0].unit.toLocaleLowerCase());
    if (!Time.isTimeSpecificity(unitName)) {
      return t.withErrorCause(`round: invalid time unit ${unitName}`);
    }

    return produce(t, (time) => {
      time.date = unitName;
      return time;
    });
  });

const roundWrap = (
  round: (f: DeciNumber, decimalPrecisionValue: DeciNumber) => DeciNumber
): NonNullable<FullBuiltinSpec['fnValues']> => {
  return async ([nValue, decimalPrecisionValue], [type] = []) => {
    const nGeneric = await nValue.getData();
    if (nGeneric === Unknown) {
      return Value.UnknownValue;
    }
    const n = getInstanceof(nGeneric, DeciNumber);
    const multiplier = Unit.multiplyMultipliers(type.unit);
    const decimalPrecision = decimalPrecisionValue
      ? getInstanceof(await decimalPrecisionValue.getData(), DeciNumber)
      : ZERO;
    if (decimalPrecision.compare(N(100)) > 0) {
      throw new RuntimeError('round: decimal precision must be < 100');
    }
    // in order for the round function to round at the correct precision, we need to first divide by
    // the unit multiplier, do the rouding, and *then* multiply by it at the end.
    return Value.Scalar.fromValue(
      round(n.div(multiplier), decimalPrecision).mul(multiplier)
    );
  };
};

const roundDateFnValues: Evaluator = async ([date], types) => {
  const d = await date.getData();
  if (typeof d !== 'bigint' && typeof d !== 'number') {
    throw new Error(`Expected date to be number or bigint and was ${typeof d}`);
  }
  const [, precision] = types ?? [];
  const unitName = singular(
    precision?.unit?.[0]?.unit?.toLocaleLowerCase() ?? ''
  );
  if (!Time.isTimeSpecificity(unitName)) {
    throw new Error(
      `Expected unit name to be time precision and was ${unitName}`
    );
  }
  return Value.DateValue.fromDateAndSpecificity(d, unitName);
};

const roundNumber = (n: DeciNumber, decimalPlaces: DeciNumber) =>
  n.round(decimalPlaces);

export const roundOperators: Record<string, BuiltinSpec> = {
  round: {
    ...overloadBuiltin(
      'round',
      [1, 2],
      [
        {
          argCount: 1,
          noAutoconvert: true,
          argCardinalities: [[1]],
          functor: roundNumberFunctor,
          fnValues: roundWrap(roundNumber),
        },
        {
          argCount: 2,
          noAutoconvert: true,
          argCardinalities: [[1, 1]],
          functor: roundNumberFunctor,
          fnValues: roundWrap(roundNumber),
        },
        {
          argCount: 1,
          noAutoconvert: true,
          argCardinalities: [[1]],
          functor: roundDateFunctor,
          fnValuesNoAutomap: roundDateFnValues,
        },
        {
          argCount: 2,
          noAutoconvert: true,
          argCardinalities: [[1, 1]],
          functor: roundDateFunctor,
          fnValuesNoAutomap: roundDateFnValues,
        },
      ]
    ),
    explanation: 'Rounds a number.',
    formulaGroup: 'Numbers',
    syntax: 'round(Number, [Precision])',
    example: 'round(3.145) \nround(3.145, 2)',
  },
  precision: {
    aliasFor: 'round',
    explanation: 'Rounds a number.',
    formulaGroup: 'Numbers',
    syntax: 'precision(Number, [Precision])',
    example: 'precision(3.145) \nprecision(3.145, 2)',
  },
  roundup: {
    argCount: [1, 2],
    noAutoconvert: true,
    functor: roundNumberFunctor,
    fnValues: roundWrap((n: DeciNumber, decimalPlaces: DeciNumber) =>
      n.ceil(decimalPlaces)
    ),
    explanation: 'Rounds a number up.',
    formulaGroup: 'Numbers',
    syntax: 'roundup(Number, [Precision])',
    example: 'roundup(3.145) \nroundup(3.145, 2)',
  },
  ceil: {
    aliasFor: 'roundup',
    explanation: 'Rounds a number up.',
    formulaGroup: 'Numbers',
    syntax: 'ceil(Number, [Precision])',
    example: 'ceil(3.145) \nceil(3.145, 2)',
  },
  rounddown: {
    argCount: [1, 2],
    noAutoconvert: true,
    functor: roundNumberFunctor,
    fnValues: roundWrap((n: DeciNumber, decimalPlaces: DeciNumber) =>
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
};
