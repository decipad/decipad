import { Time } from '@decipad/computer';
import { parse } from 'date-fns';
import { DateFormat } from './types';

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
) as Map<Time.Specificity, number>;

export const highestTimeSpecificity = (
  ...gs: Time.Specificity[]
): Time.Specificity | undefined => {
  let highestG: Time.Specificity | undefined;
  let highestGRank = -1;
  for (const g of gs) {
    const thisRank = granularityRank.get(g);
    if (thisRank && thisRank > highestGRank) {
      highestGRank = thisRank;
      highestG = g;
    }
  }
  return highestG;
};

const isValidDate = (d: Date | undefined): d is Date => {
  return d != null && !Number.isNaN(d.valueOf());
};

const combineFormats = (a: string[], b: string[]): string[] => {
  const formats: string[] = [];
  for (const aElem of a) {
    for (const bElem of b) {
      formats.push(`${aElem} ${bElem}`);
    }
  }
  return formats;
};

// Format strings reference:
// https://date-fns.org/v2.25.0/docs/format
const dayFormats = ['dd-MM-yyyy', 'yyyy-MM-dd'];
const minuteFormats = ['HH:mm', 'HHmm', 'h:m aaa', 'hh:mm aaa', 'hhmm aaa'];
const secondFormats = ['s', 'ss'];
const fractionSecondsFormats = ['S', 'SS', 'SSS', 'SSSS'];
export const dateFormats: Record<Time.Specificity, string[]> = {
  year: ['yy', 'yyyy'],
  month: ['yyyy-MM', 'MM-yyyy'],
  day: dayFormats,
  hour: combineFormats(dayFormats, ['HH']),
  minute: combineFormats(dayFormats, minuteFormats),
  second: combineFormats(
    combineFormats(dayFormats, minuteFormats),
    secondFormats
  ),
  millisecond: combineFormats(
    combineFormats(combineFormats(dayFormats, minuteFormats), secondFormats),
    fractionSecondsFormats
  ),
};

const dateFormatsForSpecificity = (
  specificity: Time.Specificity | Array<Time.Specificity>
): Record<Time.Specificity, string[]> => {
  const specificities = Array.isArray(specificity)
    ? specificity
    : [specificity];
  Object.entries(dateFormats).filter(([s]) => specificities.includes(s));
};

export function dateSpecificityFromString(value: string): Time.Specificity {
  for (const [specificity, formats] of Object.entries(dateFormats)) {
    for (const format of formats) {
      const d = parse(value, format, new Date());
      if (isValidDate(d)) {
        return specificity as Time.Specificity;
      }
    }
  }
  throw new Error(`panic: unknown granularity for ${value}`);
}

export const parseDate = (
  value: string,
  specificity?: Time.Specificity | Array<Time.Specificity>
): [DateFormat, number] | undefined => {
  const formats = specificity
    ? dateFormatsForSpecificity(specificity)
    : dateFormats;
  let d: Date | undefined;
  let format: string;
  do {
    format = getDefined(formats.shift());
    d = parse(value, format, new Date());
  } while (formats.length > 0 && !isValidDate(d));
  return isValidDate(d) ? [format, d.getTime()] : undefined;
};
