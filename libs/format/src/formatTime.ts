import FFraction, { FractionLike } from '@decipad/fraction';
import {
  areUnitsConvertible,
  convertBetweenUnits,
  parseUnit,
  TUnits,
  Units,
} from '@decipad/language';
import { asPrettyString, prettyPartsOf } from './parseMs';

const ms = { type: 'units', args: [parseUnit('millisecond')] } as Units;
const month = { type: 'units', args: [parseUnit('month')] } as Units;

export type DeciTime = {
  isPrecise: boolean;
  value: number;
  asString: string;
};

export function fromTimeUnitToTimeBase<TF extends FractionLike = FFraction>(
  units: TUnits<TF>,
  n: FFraction
): [Unit, FFraction] {
  const unit = units as Units;
  if (areUnitsConvertible(unit, ms)) {
    return [ms, convertBetweenUnits(n, unit, ms)];
  }
  if (areUnitsConvertible(unit, month)) {
    return [month, convertBetweenUnits(n, unit, month)];
  }
}

export function formatTime<TF extends FractionLike = FFraction>(
  units: TUnits<TF>,
  n: FFraction
): DeciTime {
  const [base, inMsTF] = fromTimeUnitToTimeBase(units, n);
  const inMs = inMsTF.valueOf();
  const baseOps = {
    base: base.args[0].unit === 'millisecond' ? 'millisecond' : 'month',
  };
  const asString = asPrettyString(inMs, baseOps);
  const asStringPrecise = asPrettyString(inMs, { ...baseOps, verbose: true });
  const partsOf = prettyPartsOf(inMs, baseOps);
  const value = n.valueOf();
  return {
    asString,
    asStringPrecise,
    partsOf,
    value,
  };
}
