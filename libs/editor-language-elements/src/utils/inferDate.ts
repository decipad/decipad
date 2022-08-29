import { getDefined } from '@decipad/utils';
import { parse } from 'date-fns';
import { CoercibleType } from '../types';

type DateGranularity =
  | 'millisecond'
  | 'second'
  | 'minute'
  | 'hour'
  | 'day'
  | 'month'
  | 'year';

const formatToGranularity: Record<string, DateGranularity> = {
  yyyy: 'year',
  'yyyy/MM': 'month',
  P: 'day',
  'dd/MM/yyyy': 'day',
  PP: 'day',
  Pp: 'minute',
  PPpp: 'second',
};

function isValidDate(d: Date | undefined): d is Date {
  return d != null && !Number.isNaN(d.valueOf());
}

export function parseDate(value: string): number | undefined {
  const formats = ['yyyy', 'yyyy/MM', 'P', 'dd/MM/yyyy', 'PP', 'Pp', 'PPpp'];
  let d: Date | undefined;
  do {
    const format = getDefined(formats.shift());
    d = parse(value, format, new Date());
  } while (formats.length > 0 && !isValidDate(d));
  return isValidDate(d) ? d.getTime() : undefined;
}

export function dateGranularityFromString(value: string): DateGranularity {
  for (const [format, granularity] of Object.entries(formatToGranularity)) {
    const d = parse(value, format, new Date());
    if (isValidDate(d)) {
      return granularity;
    }
  }
  return 'second'; // what?
}

const coerceToDate = (text: string): string => {
  const d = parseDate(text);
  if (d == null) {
    throw new Error(`don't know how to coerce "${text}" to a date`);
  }
  const date = new Date(d);
  const granularity = dateGranularityFromString(text);
  switch (granularity) {
    case 'year':
      return `date(${date.getUTCFullYear()})`;
    case 'month':
      return `date(${date.getUTCFullYear()}-${date.getUTCMonth() + 1})`;
    case 'day':
      return `date(${date.getUTCFullYear()}-${
        date.getUTCMonth() + 1
      }-${date.getUTCDate()})`;
    case 'hour':
      return `date(${date.getUTCFullYear()}-${
        date.getUTCMonth() + 1
      }-${date.getUTCDate()} ${date.getUTCHours()})`;
    case 'minute':
      return `date(${date.getUTCFullYear()}-${
        date.getUTCMonth() + 1
      }-${date.getUTCDate()} ${date.getUTCHours()}:${date.getUTCMinutes()})`;
    case 'second':
      return `date(${date.getUTCFullYear()}-${
        date.getUTCMonth() + 1
      }-${date.getUTCDate()} ${date.getUTCHours()}:${date.getUTCMinutes()}:${date.getUTCSeconds()})`;
    default:
      return `date(${date.getUTCFullYear()}-${
        date.getUTCMonth() + 1
      }-${date.getUTCDate()} ${date.getUTCHours()}:${date.getUTCMinutes()}:${date.getUTCSeconds()}:${date.getUTCMilliseconds()})`;
  }
};

export const inferDate = (text: string): CoercibleType | undefined => {
  if (parseDate(text) != null) {
    return {
      type: {
        kind: 'date',
        date: dateGranularityFromString(text),
      },
      coerce: coerceToDate,
    };
  }
  return undefined;
};
