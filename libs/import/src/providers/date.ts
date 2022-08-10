import { getDefined } from '@decipad/utils';
import { parse } from 'date-fns';

type DateGranularity =
  | 'millisecond'
  | 'second'
  | 'minute'
  | 'hour'
  | 'day'
  | 'month'
  | 'year';

const granularityRank = new Map(
  Object.entries({
    year: 1,
    month: 2,
    day: 3,
    hour: 4,
    minute: 5,
    second: 6,
    millisecond: 6,
  })
) as Map<DateGranularity, number>;

function isValidDate(d: Date | undefined): d is Date {
  return d != null && !Number.isNaN(d.valueOf());
}

export function parseDate(value: string): number | undefined {
  const formats = ['P', 'dd/MM/yyyy', 'PP', 'Pp', 'PPpp', 'PPPpp', 'PPPPpp'];
  let d: Date | undefined;
  do {
    const format = getDefined(formats.shift());
    d = parse(value, format, new Date());
  } while (formats.length > 0 && !isValidDate(d));
  return isValidDate(d) ? d.getTime() : undefined;
}

export function dateGranularityFromString(value: string): DateGranularity {
  switch (value.length) {
    case 4:
      return 'year'; // 2020
    case 7:
      return 'month'; // 2020-07
    case 10:
      return 'day'; // 2020-07-21
    case 13:
      return 'hour'; // 2020-07-21T04
    case 16:
      return 'minute'; // 2020-07-21T04:35
    default:
      return 'second'; // 2020-07-21T04:35:59
  }
}

export function highestDateGranularity(
  ...gs: DateGranularity[]
): DateGranularity | undefined {
  let highestG: DateGranularity | undefined;
  let highestGRank = -1;
  for (const g of gs) {
    const thisRank = granularityRank.get(g);
    if (thisRank && thisRank > highestGRank) {
      highestGRank = thisRank;
      highestG = g;
    }
  }
  return highestG;
}
