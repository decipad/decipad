import DeciNumber, { ONE } from '@decipad/number';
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
  netpresentvalue: {},
  npv: {
    aliasFor: 'netpresentvalue',
  },
};
