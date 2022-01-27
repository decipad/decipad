import Fraction from '@decipad/fraction';
import { Units } from '../type';
import { F } from '../utils';

function multipliersFor(units: Units): Fraction {
  return units.args.reduce((acc, unit) => acc.mul(unit.multiplier), F(1));
}

export function convertToMultiplierUnit(n: Fraction, units: Units): Fraction {
  return n.div(multipliersFor(units));
}
