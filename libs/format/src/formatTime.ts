import FFraction, { FractionLike, ONE } from '@decipad/fraction';
import {
  areUnitsConvertible,
  convertBetweenUnits,
  parseUnit,
  TUnits,
  Units,
} from '@decipad/language';
import pluralize from 'pluralize';
import { IntermediateDeciNumber } from './formatNumber';
import { Options, prettyPartsOf } from './parseMs';

const ms = { type: 'units', args: [parseUnit('millisecond')] } as Units;
const month = { type: 'units', args: [parseUnit('month')] } as Units;

export function fromTimeUnitToTimeBase(
  unit: Units,
  n: FFraction
): [Units | null, FFraction] {
  if (areUnitsConvertible(unit, ms)) {
    return [ms, convertBetweenUnits(n, unit, ms)];
  }
  if (areUnitsConvertible(unit, month)) {
    return [month, convertBetweenUnits(n, unit, month)];
  }
  return [null, n];
}

export function formatTime<TF extends FractionLike = FFraction>(
  _locale: string,
  units: TUnits<TF>,
  n: FFraction,
  args: Partial<Options> = {}
): IntermediateDeciNumber {
  const [base, inMsTF] = fromTimeUnitToTimeBase(units as never as Units, n);
  const value = inMsTF.valueOf();
  const unitAsString = pluralize(units.args[0].unit, n.valueOf());

  if (base === null) {
    throw new Error('Invalid conversion to non time unit');
  }

  const isPrecise = value < 1;

  const baseOps = {
    ...args,
    ...(isPrecise ? { formatSubTime: true, verbose: false } : {}),
    base: base.args[0].unit === 'millisecond' ? 'millisecond' : 'month',
  } as Options;
  const partsOf = prettyPartsOf(value, baseOps);

  return {
    asStringPrecise: `${n.valueOf()} ${unitAsString}`,
    isPrecise,
    partsOf,
    value:
      base.args[0].unit === 'millisecond'
        ? value !== 0
          ? inMsTF.div(1000).valueOf()
          : value
        : value,
  };
}

export function isTimeUnit<TF extends FractionLike = FFraction>(
  units: TUnits<TF>
): boolean {
  const unit = units?.args[0];
  return (
    units?.args.length === 1 &&
    unit != null &&
    (unit.baseQuantity === 'second' || unit.baseQuantity === 'month') &&
    new FFraction(unit.exp).equals(ONE)
  );
}
