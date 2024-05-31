import type DeciNumber from '@decipad/number';
import type { Unit as TUnit } from '@decipad/language-interfaces';
import { ONE, N } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import {
  areUnitsConvertible,
  convertBetweenUnits,
  parseUnit,
  Unit,
} from '@decipad/language';
import pluralize from 'pluralize';

import type { Options } from './parseMs';
import { prettifyTimeMs as getPrettyPartsOfTime } from './parseMs';
import type { IntermediateDeciNumber } from './formatNumber';

import { once } from '@decipad/utils';

const ms = once(() => [parseUnit('millisecond')] as TUnit[]);

export function fromTimeUnitToTimeBase(
  unit: TUnit[],
  n: DeciNumber
): [DeciNumber, boolean] {
  const [firstUnit] = unit;
  const unitLargerThanDay =
    firstUnit.baseQuantity === 'month' ||
    firstUnit.baseQuantity === 'year' ||
    Unit.normalizeUnitNameString(firstUnit.unit) === 'week';
  if (unitLargerThanDay) {
    return [n, false];
  }
  if (areUnitsConvertible(unit, ms())) {
    return [convertBetweenUnits(n, unit, ms()), true];
  }
  throw new Error('Invalid conversion to non time unit');
}

export function formatTime(
  locale: string,
  units: TUnit[],
  n: DeciNumber,
  args: Partial<Options>,
  formatAnyUnit: (
    loc: string,
    un: TUnit[],
    nu: DeciNumber
  ) => IntermediateDeciNumber
): IntermediateDeciNumber {
  const [inMsTF, simplify] = fromTimeUnitToTimeBase(units, n);
  const value = inMsTF.valueOf();

  const unitStr = pluralize(units[0].unit, n.valueOf());
  const asStringPrecise = `${n.valueOf()} ${unitStr}`;

  if (!simplify || value === 0) {
    return {
      ...formatAnyUnit(locale, units, n),
      formatOptions: null,
      asStringPrecise,
    };
  }
  return {
    asStringPrecise,
    formatOptions: null,
    isPrecise: true,
    partsOf: getPrettyPartsOfTime(
      value,
      value < 1 ? { ...args, formatSubTime: true, verbose: false } : args
    ),
    value: inMsTF.div(N(1000)).valueOf(),
  };
}

export function isTimeUnit(units: TUnit[]): boolean {
  const unit = units[0];
  return (
    units?.length === 1 &&
    unit != null &&
    (unit.baseQuantity === 'second' || unit.baseQuantity === 'month') &&
    N(unit.exp).equals(ONE)
  );
}
