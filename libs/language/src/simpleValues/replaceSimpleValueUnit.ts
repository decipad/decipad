import { getDefined } from '@decipad/utils';
import { N } from '@decipad/number';
import { findLiteralNumber, SimplisticValue } from './common';
import { isValue } from './isValue';
import { AST, decilang, Unit } from '..';
import { num } from '../utils';
import { unitToAST } from '../../../parse/src/utils/unitToAST';

/**
 * Takes a simple value (an AST that passed `isValue`) and replaces the unit with the given unit.
 *
 * In case of an error, returns undefined.
 */
export function replaceSimpleValueUnit(
  exp: AST.Expression,
  unit: Unit[] | '%' | null | undefined
): SimplisticValue | undefined {
  if (!isValue(exp)) return undefined;

  const justTheNumber = findLiteralNumber(exp);
  if (!justTheNumber) return undefined;

  if (unit == null) {
    return num(justTheNumber);
  }

  if (unit === '%') {
    return num(justTheNumber.div(N(100)), 'percentage');
  }

  return decilang<SimplisticValue>`${num(justTheNumber)} ${getDefined(
    unitToAST(unit)
  )}`;
}
