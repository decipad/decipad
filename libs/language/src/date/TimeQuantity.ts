/* eslint-disable no-underscore-dangle */
import { singular } from 'pluralize';
import { Time, Units } from '..';
import { RuntimeError } from '../interpreter';
import { getDefined } from '../utils';
import { sortTimeUnits, timeUnitFromUnit } from '.';

export class TimeQuantity {
  timeUnits = new Map<Time.Unit, bigint>();
  timeUnitsDiff = new Map<Time.Unit, bigint>();

  constructor(
    timeUnits: TimeQuantity['timeUnits'] | Partial<Record<Time.Unit, bigint>>,
    timeUnitsDiff?:
      | TimeQuantity['timeUnits']
      | Partial<Record<Time.Unit, bigint>>
  ) {
    {
      const entries =
        timeUnits instanceof Map
          ? timeUnits.entries()
          : (Object.entries(timeUnits) as Iterable<[Time.Unit, bigint]>);

      const unsorted = new Map(entries);
      for (const unit of sortTimeUnits(unsorted.keys())) {
        this.timeUnits.set(
          timeUnitFromUnit(unit),
          getDefined(unsorted.get(unit))
        );
      }
    }

    if (timeUnitsDiff) {
      const entries =
        timeUnitsDiff instanceof Map
          ? timeUnitsDiff.entries()
          : (Object.entries(timeUnitsDiff) as Iterable<[Time.Unit, bigint]>);

      const unsorted = new Map(entries);
      for (const unit of sortTimeUnits(unsorted.keys())) {
        this.timeUnitsDiff.set(
          timeUnitFromUnit(unit),
          getDefined(unsorted.get(unit))
        );
      }
    }
  }

  static fromUnits(number: bigint, units: Units): TimeQuantity {
    if (units.args.length !== 1) {
      throw new RuntimeError(
        'Cannot construct time quantity from more than one unit of time'
      );
    }
    const unit = singular(units.args[0].unit);
    return new TimeQuantity({ [unit]: number });
  }

  getData() {
    return Array.from(this.timeUnits.entries());
  }
}
