import { OneResult } from '@decipad/language';
import { StringAggregation } from './tableTypes';

type ColumnStringAggregator = (column: OneResult[]) => StringAggregation;
type StringAggAcc = Record<string, bigint>;
interface Top {
  value: string;
  occurrences: bigint;
}

export const columnStringDecoration: ColumnStringAggregator = (column) => {
  const counters = column.reduce((agg, cell) => {
    if (typeof cell === 'string') {
      if (Object.hasOwn(agg, cell)) {
        // eslint-disable-next-line no-param-reassign
        agg[cell] = (agg[cell] || 0n) + 1n;
      }
      return agg;
    }
    return agg;
  }, {} as StringAggAcc);

  const top: Top = {
    value: '',
    occurrences: 0n,
  };

  for (const [str, occurrences] of Object.entries(counters)) {
    if (occurrences > top.occurrences) {
      top.value = str;
      top.occurrences = occurrences;
    }
  }

  return {
    uniq: BigInt(Object.keys(counters).length),
    top,
  };
};
