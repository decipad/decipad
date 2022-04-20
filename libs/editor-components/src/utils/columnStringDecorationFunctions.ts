import {
  OneResult,
  serializeType,
  buildType as t,
  Result,
} from '@decipad/language';
import { AggregateColumn, StringAggregation } from '@decipad/editor-types';
import Fraction from '@decipad/fraction';

type StringAggAcc = Record<string, bigint>;
type Aggregation = () => Promise<Result>;

type ColumnStringDecorations = {
  uniq: Aggregation;
  top: Aggregation;
};

const buildCounters = (column: OneResult[]): StringAggAcc =>
  column.reduce((agg, cell) => {
    if (typeof cell === 'string') {
      // eslint-disable-next-line no-param-reassign
      agg[cell] = (agg[cell] || 0n) + 1n;
      return agg;
    }
    return agg;
  }, {} as StringAggAcc);

export const buildColumnStringDecoration = (
  column: OneResult[]
): ColumnStringDecorations => {
  const uniq = async (): Promise<Result> => {
    const counters = buildCounters(column);
    const strings = Object.keys(counters);
    const counts = Object.values(counters).map((n) => new Fraction(n));
    const { length } = strings;

    const result = {
      value: [strings, counts],
      type: serializeType(
        t.table({
          indexName: '',
          length,
          columnNames: ['string', 'count'],
          columnTypes: [t.string(), t.number()],
        })
      ),
    };

    return result;
  };

  const top: Aggregation = async (maxCount = 5): Promise<Result> => {
    const counters = buildCounters(column);
    const sorted = Object.entries(counters).sort(([, countA], [, countB]) =>
      Number(countB - countA)
    );
    const topEntries = sorted.slice(0, maxCount);
    const topStrings = topEntries.map(([key]) => key);

    return {
      value: topStrings,
      type: serializeType(t.column(t.string(), topStrings.length)),
    };
  };

  return {
    uniq,
    top,
  };
};

export const columnStringDecoration = (
  column: OneResult[]
): AggregateColumn<'string', StringAggregation> => {
  return async (_col, aggregation): Promise<Result> => {
    const aggregations = buildColumnStringDecoration(column);
    const resultFn = aggregations[aggregation];
    if (typeof resultFn === 'function') {
      const result = resultFn();
      return result;
    }
    throw new Error(`do not suport aggregation ${aggregation}`);
  };
};
