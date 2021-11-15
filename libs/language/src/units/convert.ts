import Fraction from 'fraction.js';
import { getDefined } from '@decipad/utils';
import { getUnitByName } from './known-units';

export function areUnitsConvertible(a: string, b: string): boolean {
  const aUnit = getUnitByName(a);
  if (!aUnit) {
    return false;
  }
  const bUnit = getUnitByName(b);
  if (!bUnit) {
    return false;
  }

  if (aUnit.baseQuantity !== bUnit.baseQuantity) {
    return false;
  }

  return true;
}

export function convertBetweenUnits(
  n: Fraction,
  from: string,
  to: string
): Fraction {
  if (from === to) {
    return n;
  }
  if (!areUnitsConvertible(from, to)) {
    throw new TypeError(`Don't know how to convert between ${from} and ${to}`);
  }

  const fromUnit = getDefined(getUnitByName(from));
  const toUnit = getDefined(getUnitByName(to));

  return toUnit.fromBaseQuantity(fromUnit.toBaseQuantity(n));
}

export function convertFromBaseUnitIfKnown(
  n: Fraction,
  from: string,
  pow: number
): Fraction {
  const unit = getUnitByName(from);
  if (unit) {
    return n.mul(unit.fromBaseQuantity(new Fraction(1)).pow(pow));
  }
  return n;
}

export function convertToBaseUnitIfKnown(
  n: Fraction,
  to: string,
  pow: number
): Fraction {
  const unit = getUnitByName(to);
  if (unit) {
    return n.mul(unit.toBaseQuantity(new Fraction(1)).pow(pow));
  }
  return n;
}
