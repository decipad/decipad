import { FC } from 'react';
import { format as formatDate } from 'date-fns-tz';
import { ResultProps } from '../../lib/results';

export const formatUTCDate = (date: Date, form: string): string => {
  return formatDate(date, form);
};

export const DateResult = ({
  type,
  value,
}: ResultProps<'date'>): ReturnType<FC> => {
  const date = new Date(Number(value));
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
        format = 'MMM do uuuu HH:mm';
      }
      break;
    }
  }

  const string = format ? formatUTCDate(date, format) : date.toISOString();
  return <span>{string}</span>;
};
