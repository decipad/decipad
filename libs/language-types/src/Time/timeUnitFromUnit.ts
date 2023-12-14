import * as Time from './Time';
import { Unit } from '@decipad/language-units';
import { singular } from '@decipad/language-utils';
import { timeUnits } from './timeUnits';

export const timeUnitFromUnit = (unit: Unit.Unit | string): Time.TimeUnit => {
  const u = singular((unit as Unit.Unit).unit ?? unit);
  if (!timeUnits.has(u)) {
    throw new Error(`Expected time unit and got ${u}`);
  }
  return u as Time.TimeUnit;
};
