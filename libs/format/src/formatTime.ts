import FFraction, { FractionLike } from '@decipad/fraction';
import {
  convertBetweenUnits,
  parseUnit,
  TUnits,
  Units,
} from '@decipad/language';
import prettyMilliseconds from 'pretty-ms';

const ms = { type: 'units', args: [parseUnit('millisecond')] };

export type DeciTime = {
  isPrecise: boolean;
  value: number;
  asString: string;
  asStringPrecise: string;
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
  const asString = prettyMilliseconds(inMs);
  const asStringPrecise = prettyMilliseconds(inMs, { verbose: true });
  const value = n.valueOf();
  return {
    asString,
    asStringPrecise,
    isPrecise: asString === asStringPrecise,
    value,
  };
}
