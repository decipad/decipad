import { getDefined } from '@decipad/utils';
import type * as Time from './Time';
import { DateTime } from 'luxon';
import { timeUnitToJSDateUnit } from './timeUnitToJsDateUnit';

/**
 * Create a Luxon DateTime without a timezone offset from a date-like arg
 */
const toLuxonUTC = (date: bigint | number | DateTime) => {
  if (typeof date === 'bigint') {
    date = Number(date);
  }
  if (date instanceof DateTime) {
    return date.toUTC();
  }
  // if (date == null)
  if (typeof date !== 'number') {
    throw new Error(
      `panic: toLuxon(date) passed an invalid date: ${date} (${typeof date})`
    );
  }
  return DateTime.fromMillis(date).toUTC();
};

export const addTime = async (
  date: bigint | undefined,
  timeUnit: Time.TimeUnit,
  quantity: bigint
): Promise<bigint | undefined> => {
  if (date == null) {
    return undefined;
  }
  const [composedUnit, compositeMultiplier] = getDefined(
    timeUnitToJSDateUnit[timeUnit],
    `bad time unit ${timeUnit}`
  );

  const added = (await toLuxonUTC(date)).plus({
    [composedUnit]: Number(BigInt(quantity) * compositeMultiplier),
  });

  return BigInt(added.toMillis());
};
