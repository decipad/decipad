import DeciNumber, { ONE, ZERO, fromNumber } from '@decipad/number';
import { getDefined } from '@decipad/utils';
import { BuiltinSpec } from '../interfaces';
import { Type } from '../../type';
import { getInstanceof } from '../../utils';

export const compoundOperators: { [fname: string]: BuiltinSpec } = {
  compoundrate: {
    argCount: 2,
    functor: ([rate, periods]) =>
      Type.combine(periods.isScalar('number'), rate.isScalar('number')),
    fn: ([_rate, _periods]) => {
      const rate = getInstanceof(_rate, DeciNumber);
      const periods = getInstanceof(_periods, DeciNumber);
      return rate.add(ONE).pow(periods).sub(ONE);
    },
  },
  futurevalue: {
    argCount: 4,
    noAutoconvert: true,
    functor: ([initial, rate, repsPerTime, time]) =>
      Type.combine(
        rate.isScalar('number'),
        repsPerTime.isScalar('number'),
        time.isScalar('number'),
        initial.isScalar('number')
      ),
    fn: ([_initial, _rate, _repsPerTime, _time]) => {
      const initial = getInstanceof(_initial, DeciNumber);
      const rate = getInstanceof(_rate, DeciNumber);
      const repsPerTime = getInstanceof(_repsPerTime, DeciNumber);
      const time = getInstanceof(_time, DeciNumber);

      const compounded = getDefined(
        compoundOperators.compoundrate.fn?.([
          rate.div(repsPerTime),
          repsPerTime.mul(time),
        ])
      );
      return compounded.add(ONE).mul(initial);
    },
  },
  fv: {
    aliasFor: 'futurevalue',
  },
  netpresentvalue: {
    argCount: 2,
    argCardinalities: [1, 2],
    functor: ([rate, values]) =>
      Type.combine(
        rate.isScalar('number'),
        Type.either(
          values.isScalar('number'),
          values.isColumn().reducedToLowest().isScalar('number')
        )
      ),
    fn: ([_rate, values]) => {
      const rate = getInstanceof(_rate, DeciNumber);
      const onePlusRate = ONE.add(rate);
      return getInstanceof(values, Array).reduce<DeciNumber>(
        (sum, _value, index) => {
          const value = getInstanceof(_value, DeciNumber);
          return sum.add(value.div(onePlusRate.pow(fromNumber(index + 1))));
        },
        ZERO
      );
    },
  },
  npv: {
    aliasFor: 'netpresentvalue',
  },
};
