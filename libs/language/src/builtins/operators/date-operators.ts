import { singular } from 'pluralize';
import { DateTime } from 'luxon';
import { Type, buildType } from '../../type';
import { BuiltinSpec } from '../interfaces';
import { isTimeSpecificity } from '../../date/index';
import { NumberValue, RuntimeError } from '../../value';
import { buildType as t } from '../../type';

const extractFunctor: BuiltinSpec['functor'] = async ([n, precision]) =>
  (await Type.combine(precision.isTimeQuantity(), n.isDate())).mapType((t) => {
    if (!precision.unit || precision.unit.length !== 1) {
      return t.withErrorCause(`round: invalid time unit`);
    }
    const unitName = singular(precision.unit[0].unit.toLocaleLowerCase());
    if (!isTimeSpecificity(unitName)) {
      return t.withErrorCause(`extract: invalid time unit ${unitName}`);
    }

    return buildType.number();
  });

export const dateOperators: Record<string, BuiltinSpec> = {
  pick: {
    argCount: 2,
    functor: extractFunctor,
    fnValues: async ([date], types) => {
      const d = await date.getData();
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
      if (unitName === 'undefined') {
        throw new RuntimeError('undefined date');
      }
      const luxonDate = DateTime.fromMillis(Number(d), { zone: 'UTC' });
      return NumberValue.fromValue(luxonDate.get(unitName));
    },
    explanation:
      'Extracts a component from a date (year, month, day, hour, etc.)',
    syntax: 'pick(Date, Precision)',
    example: 'pick(date(2020-03-15), day)',
    formulaGroup: 'Dates',
  },
  now: {
    functor: undefined,
    fnValues: () => {
      return NumberValue.fromValue(DateTime.now().toUnixInteger());
    },
    argCount: 0,
    noAutoconvert: true,

    explanation: 'Returns the current date',
    syntax: 'now()',
    example: 'now()',
    formulaGroup: 'Dates',
  },
};
