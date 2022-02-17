import { FC } from 'react';
import { format as formatDate } from 'date-fns';
import { CodeResultProps } from '../../types';

/** returns the timezone offset (eg +02:00) in milliseconds */
const timezoneOffset = (d: Date) => {
  return d.getTimezoneOffset() * 1000 * 60;
};

export const formatUTCDate = (
  date: Date,
  form: string,
  fullUTC = false
): string => {
  /* HACK: Offset the date by the timezone offset
   * so that the timezone-ignorant date-fns can format it normally */
  const hackedDate = date.valueOf() + timezoneOffset(date);
  return formatDate(hackedDate, form) + (fullUTC ? ' UTC' : '');
};

export const DateResult = ({
  type,
  value,
}: CodeResultProps<'date'>): ReturnType<FC> => {
  const date = new Date(Number(value));
  let fullUTC = false;
  let format;
  switch (type.date) {
    case 'year': {
      format = 'uuuu';
      break;
    }
    case 'month': {
      format = 'MMM uuuu';
      break;
    }
    case 'day': {
      format = 'MMM do uuuu';
      break;
    }
    default: {
      if (date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0) {
        fullUTC = true;
        format = 'MMM do uuuu HH:mm';
      }
      break;
    }
  }

  const string = format
    ? formatUTCDate(date, format, fullUTC)
    : date.toISOString();
  return <span>{string}</span>;
};
