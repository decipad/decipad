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
    explanation:
      'Calculates the compound rate of a given number of periods based on a constant rate.',
    example: 'compoundrate(5%, 36 months)',
    syntax: 'compoundrate(Rate, Nº of Periods)',
    formulaGroup: 'Finance',
  },
  futurevalue: {
    argCount: 3,
    noAutoconvert: true,
    functor: ([periodicInterest, nPer, presentValue]) =>
      Type.combine(
        periodicInterest.isScalar('number'),
        nPer.isScalar('number'),
        presentValue.isScalar('number')
      ),
    fn: ([_periodicInterest, _nPer, _presentValue]) => {
      const presentValue = getInstanceof(_presentValue, DeciNumber);
      const periodicInterest = getInstanceof(_periodicInterest, DeciNumber);
      const nPer = getInstanceof(_nPer, DeciNumber);

      const compounded = getDefined(
        compoundOperators.compoundrate.fn?.([periodicInterest, nPer])
      );
      return compounded.add(ONE).mul(presentValue);
    },
    explanation:
      'Future value based on periodic payments and initial amount given an interest rate.',
    example: 'fv(5%, 36 months, $50k)',
    formulaGroup: 'Finance',
    syntax: 'futurevalue(Rate, Nº of Periods, Initial Amount)',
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
    explanation:
      'Net present value of investment given cash flows and a discount rate.',
    example: 'npv(5%, Table.Column)',
    formulaGroup: 'Finance',
    syntax: 'npv(Discount Rate, Future Cashflows Column)',
  },
  npv: {
    aliasFor: 'netpresentvalue',
  },
  paymentamounts: {
    argCount: 3,
    noAutoconvert: true,
    argCardinalities: [1, 1, 1],
    functor: ([rate, numberOfPayments, loanAmount]) =>
      Type.combine(
        rate.isScalar('number'),
        numberOfPayments.isScalar('number'),
        loanAmount.isScalar('number'),
        loanAmount.divideUnit(numberOfPayments.unit)
      ),
    fn: ([_rate, _numberOfPeriods, _loanAmount]) => {
      const rate = getInstanceof(_rate, DeciNumber);
      const numberOfPeriods = getInstanceof(_numberOfPeriods, DeciNumber);
      const loanAmount = getInstanceof(_loanAmount, DeciNumber);

      return loanAmount
        .mul(rate)
        .mul(ONE.add(rate).pow(numberOfPeriods))
        .div(ONE.add(rate).pow(numberOfPeriods).sub(ONE));
    },
    explanation: 'Loan payment amount',
    syntax: 'pmt(Rate, Nº Payments, Loan)',
    example: 'pmt(3%, 36 months, $10k)',
    formulaGroup: 'Finance',
  },
  pmt: {
    aliasFor: 'paymentamounts',
  },
};
