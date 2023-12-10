import { singular } from 'pluralize';
import { Time, getTimeUnit } from '.';
import type { Unit } from '..';
import { RuntimeError } from '../value';

export function timeUnitFromUnits(units: Unit[]): Time.Unit {
  if (units.length !== 1) {
    throw new RuntimeError(
      'Cannot construct time quantity from more than one unit of time'
    );
  }
  const unit = singular(units[0].unit);
  return getTimeUnit(unit);
}
