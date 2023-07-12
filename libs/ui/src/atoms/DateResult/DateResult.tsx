import { formatUTCDate } from '@decipad/utils';
import { FC } from 'react';
import { CodeResultProps } from '../../types';

export const DateResult = ({
  type,
  value,
}: CodeResultProps<'date'>): ReturnType<FC> => {
  if (typeof value === 'symbol' || value == null) {
    return <span>?</span>;
  }
  const date = new Date(Number(value));
  let fullUTC = false;
  let format;
  switch (type.date) {
    case 'year': {
      format = 'yyyy';
      break;
    }
    case 'quarter': {
      format = "yyyy'Q'q";
      break;
    }
    case 'month': {
      format = 'MMM yyyy';
      break;
    }
    case 'day': {
      format = 'MMM d yyyy';
      break;
    }
    default: {
      if (date.getUTCSeconds() === 0 && date.getUTCMilliseconds() === 0) {
        fullUTC = true;
        format = 'MMM d yyyy HH:mm';
      }
      break;
    }
  }

  let string;
  try {
    string = format ? formatUTCDate(date, format, fullUTC) : date.toISOString();
  } catch (e) {
    console.error(e);
  }

  return <span data-highlight-changes>{string}</span>;
};
