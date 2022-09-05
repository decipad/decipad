import { getDefined } from '@decipad/utils';
import { parse } from 'date-fns';
import { DateFormat, DateGranularity } from './types';

const formatToGranularity: Record<string, DateGranularity> = {
  yyyy: 'year',
  'MM/yyyy': 'month',
  'MM-yyyy': 'month',
  'yyyy/MM': 'month',
  'yyyy-MM': 'month',
  'yyyy-MM-dd': 'day',
  'yyyy/MM/dd': 'day',
  'dd/MM/yyyy': 'day',
  'dd-MM-yyyy': 'day',
  P: 'day',
  PP: 'day',
  'yyyy-MM-dd HH': 'hour',
  'yyyy/MM/dd HH': 'hour',
  'yyyy-MM-dd HH:mm': 'minute',
  'yyyy/MM/dd HH:mm': 'minute',
  Pp: 'minute',
  'yyyy-MM-dd HH:mm:ss': 'second',
  PPpp: 'second',
};

function isValidDate(d: Date | undefined): d is Date {
  return d != null && !Number.isNaN(d.valueOf());
}

export function dateGranularityFromString(value: string): DateGranularity {
  for (const [format, granularity] of Object.entries(formatToGranularity)) {
    const d = parse(value, format, new Date());
    if (isValidDate(d)) {
      return granularity;
    }
  }
  throw new Error(`panic: unknown granularity for ${value}`);
}

export const parseDate = (
  value: string,
  granularity?: DateGranularity
): [DateFormat, number] | undefined => {
  let formats = Object.keys(formatToGranularity);
  if (granularity) {
    formats = formats.filter((f) => formatToGranularity[f] === granularity);
  }
  let d: Date | undefined;
  let format: string;
  do {
    format = getDefined(formats.shift());
    d = parse(value, format, new Date());
  } while (formats.length > 0 && !isValidDate(d));
  if (!isValidDate(d)) {
    return undefined;
  }
  const offset = d.getTimezoneOffset() * 60 * 1000;
  const utcD = new Date(d.getTime() - offset);
  return isValidDate(d) ? [format, utcD.getTime()] : undefined;
};
