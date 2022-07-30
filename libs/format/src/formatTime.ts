import FFraction, { FractionLike } from '@decipad/fraction';
import {
  convertBetweenUnits,
  parseUnit,
  TUnits,
  Units,
} from '@decipad/language';
import { asPrettyString, prettyPartsOf } from './parseMs';

const ms = { type: 'units', args: [parseUnit('millisecond')] };

export type DeciTime = {
  isPrecise: boolean;
  value: number;
  asString: string;
};

export function fromTimeUnitToMs<TF extends FractionLike = FFraction>(
  units: TUnits<TF>,
  n: FFraction
): FFraction {
  return convertBetweenUnits(n, units as Units, ms);
}

export function formatTime<TF extends FractionLike = FFraction>(
  units: TUnits<TF>,
  n: FFraction
): DeciTime {
  const inMs = fromTimeUnitToMs(units, n).valueOf();
  const asString = asPrettyString(inMs);
  const asStringPrecise = asPrettyString(inMs, { verbose: true });
  const partsOf = prettyPartsOf(inMs);
  const value = n.valueOf();
  return {
    asString,
    asStringPrecise,
    partsOf,
    value,
  };
}
