import FFraction, { FractionLike } from '@decipad/fraction';
import {
  areUnitsConvertible,
  convertBetweenUnits,
  parseUnit,
  TUnits,
  Units,
} from '@decipad/language';
import pluralize from 'pluralize';
import { unpreciseButSafeFractionAsNumber } from './formatNumber';
import { asPrettyString, Options, prettyPartsOf } from './parseMs';

const ms = { type: 'units', args: [parseUnit('millisecond')] } as Units;
const month = { type: 'units', args: [parseUnit('month')] } as Units;

export type DeciTime = {
  value: number;
  asString: string;
  asStringPrecise: string;
  partsOf: string[];
};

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
  units: TUnits<TF>,
  n: FFraction
): DeciTime {
  const [base, inMsTF] = fromTimeUnitToTimeBase(units as never as Units, n);
  const value = n.valueOf();
  const unitAsString = pluralize(units.args[0].unit, value);

  if (base === null) {
    const [, maybePrecise] = unpreciseButSafeFractionAsNumber(n);
    const str = `${maybePrecise} ${unitAsString}`;
    return {
      asString: str,
      asStringPrecise: str,
      value: maybePrecise,
      partsOf: [str],
    };
  }

  const inMs = inMsTF.valueOf();
  const baseOps = {
    base: base.args[0].unit === 'millisecond' ? 'millisecond' : 'month',
  } as Options;
  const asString = asPrettyString(inMs, { ...baseOps, verbose: true });
  const partsOf = prettyPartsOf(inMs, baseOps);

  return {
    asString,
    asStringPrecise: `${value} ${unitAsString}`,
    partsOf,
    value,
  };
}
