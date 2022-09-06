import { format as formatDate } from 'date-fns';
import { dateSpecificityFromString } from './date';
import { parseDate } from './parseDate';
import { CoercibleType, DateGranularity } from './types';

export const coerceToDate = (text: string): string => {
  const parsed = parseDate(text);
  if (!parsed) {
    throw new Error(`don't know how to coerce "${text}" to a date`);
  }
  const d = parsed[1];
  const granularity = dateSpecificityFromString(text);
  switch (granularity) {
    case 'year':
      return `date(${formatDate(d, 'yyyy')})`;
    case 'month':
      return `date(${formatDate(d, 'yyyy-MM')})`;
    case 'day':
      return `date(${formatDate(d, 'yyyy-MM-dd')})`;
    case 'hour':
      return `date(${formatDate(d, 'yyyy-MM-dd HH')})`;
    case 'minute':
      return `date(${formatDate(d, 'yyyy-MM-dd HH:mm')})`;
    default:
      return `date(${formatDate(d, 'yyyy-MM-dd HH:mm:ss')})`;
  }
};

export const inferDate = (
  text: string,
  granularity?: DateGranularity
): CoercibleType | undefined => {
  if (parseDate(text, granularity) != null) {
    return {
      type: {
        kind: 'date',
        date: dateSpecificityFromString(text),
      },
      coerced: coerceToDate(text),
    };
  }
  return undefined;
};
