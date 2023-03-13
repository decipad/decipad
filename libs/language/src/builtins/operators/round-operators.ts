import produce from 'immer';
import DeciNumber, { N, ZERO } from '@decipad/number';
import { singular } from 'pluralize';
import { RuntimeError } from '../../interpreter';
import { getInstanceof, multiplyMultipliers } from '../../utils';
import { Type } from '../../type';
import { BuiltinSpec } from '../interfaces';
import { isTimeSpecificity } from '../../date/index';
import { overloadBuiltin } from '../overloadBuiltin';
import { DateValue, Scalar } from '../../value';

const roundNumberFunctor: BuiltinSpec['functor'] = ([n, precision]) =>
  Type.combine((precision ?? n).isScalar('number'), n.isScalar('number'));

const roundDateFunctor: BuiltinSpec['functor'] = ([n, precision]) =>
  Type.combine(precision.isScalar('number'), n.isDate()).mapType((t) => {
    if (!precision.unit || precision.unit.length !== 1) {
      return t.withErrorCause(`round: invalid time unit`);
    }
    const unitName = singular(precision.unit[0].unit.toLocaleLowerCase());
    if (!isTimeSpecificity(unitName)) {
      return t.withErrorCause(`round: invalid time unit ${unitName}`);
    }

    return produce(t, (time) => {
      time.date = unitName;
      return time;
    });
  });

const roundWrap = (
  round: (f: DeciNumber, decimalPrecisionValue: DeciNumber) => DeciNumber
): NonNullable<BuiltinSpec['fnValues']> => {
  return ([nValue, decimalPrecisionValue], [type] = []) => {
    const n = getInstanceof(nValue.getData(), DeciNumber);
    const multiplier = multiplyMultipliers(type.unit);
    const decimalPrecision = decimalPrecisionValue
      ? getInstanceof(decimalPrecisionValue.getData(), DeciNumber)
      : ZERO;
    if (decimalPrecision.compare(N(100)) > 0) {
      throw new RuntimeError('round: decimal precision must be < 100');
    }
    // in order for the round function to round at the correct precision, we need to first divide by
    // the unit multiplier, do the rouding, and *then* multiply by it at the end.
    return Scalar.fromValue(
      round(n.div(multiplier), decimalPrecision).mul(multiplier)
    );
  };
};

export const roundOperators: Record<string, BuiltinSpec> = {
  round: {
    ...overloadBuiltin(
      'round',
      [1, 2],
      [
        {
          argTypes: ['number', 'number'],
          functor: roundNumberFunctor,
          fnValues: roundWrap((n: DeciNumber, decimalPlaces: DeciNumber) =>
            n.round(decimalPlaces)
          ),
        },
        {
          argTypes: ['number'],
          functor: roundNumberFunctor,
          fnValues: roundWrap((n: DeciNumber, decimalPlaces: DeciNumber) =>
            n.round(decimalPlaces)
          ),
        },
        {
          argTypes: ['date', 'number'],
          functor: roundDateFunctor,
          fnValues: ([date], types) => {
            const d = date.getData();
            if (typeof d !== 'bigint' && typeof d !== 'number') {
              throw new Error(
                `Expected date to be number or bigint and was ${typeof d}`
              );
            }
            const [, precision] = types ?? [];
            const unitName = singular(
              precision?.unit?.[0]?.unit?.toLocaleLowerCase() ?? ''
            );
            if (!isTimeSpecificity(unitName)) {
              throw new Error(
                `Expected unit name to be time precision and was ${unitName}`
              );
            }
            return DateValue.fromDateAndSpecificity(d, unitName);
          },
        },
      ],
      'prefix'
    ),
    explanation: `Gives you a rounded version of a number. Optionally, you can specify the number of decimal places as the second argument.
      Example:

      \`round(Number, 2)\`

      Can also be used with dates:

      \`\`\`
      round(Date, month)
      round(Date, quarter)
      round(Date, day)
      \`\`\``,
  },
  precision: {
    aliasFor: 'round',
  },
  roundup: {
    argCount: [1, 2],
    noAutoconvert: true,
    functor: roundNumberFunctor,
    fnValues: roundWrap((n: DeciNumber, decimalPlaces: DeciNumber) =>
      n.ceil(decimalPlaces)
    ),
    explanation:
      'Rounds the number to the nearest largest integer or number with the given decimal places.',
  },
  ceil: {
    aliasFor: 'roundup',
  },
  rounddown: {
    argCount: [1, 2],
    noAutoconvert: true,
    functor: roundNumberFunctor,
    fnValues: roundWrap((n: DeciNumber, decimalPlaces: DeciNumber) =>
      n.floor(decimalPlaces)
    ),
    explanation:
      'Rounds a number to the nearest smaller integer or number with the given decimal places',
  },
  floor: {
    aliasFor: 'rounddown',
  },
};
