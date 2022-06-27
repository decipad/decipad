import { SeriesType } from '@decipad/editor-types';
import { Time } from '@decipad/computer';

const dateYearIterator = (initialValue: string): Iterator<string> => {
  let value;
};

export const dateIterator = (
  granularity: Time.Specificity,
  initialValue: string
): Iterator<string> => {
  switch (granularity) {
    case 'year':
      return dateYearIterator(initialValue);
  }
  throw new Error(`unsupported date granularity ${granularity}`);
};

export const seriesIterator = (
  type: SeriesType,
  granularity: Time.Specificity,
  initialValue: string
): Iterator<string> => {
  if (granularity == null) {
    throw new Error('Date series requires granularity');
  }
  switch (type) {
    case 'date':
      return dateIterator(granularity, initialValue);
  }
};
