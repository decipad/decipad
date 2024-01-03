import { ColumnLike, Comparable } from '@decipad/column';
import { Result, SerializedType } from '@decipad/computer';
import { useEffect, useState } from 'react';
import { useComputer } from '@decipad/react-contexts';
import { aggregateMany } from '../utils/aggregateMany';

export interface UseAggregationsProps {
  tableName?: string;
  aggregationTypes: Array<string | undefined>;
  columns: Array<{
    type: SerializedType;
    value: ColumnLike<Comparable>;
    name: string;
  }>;
  roundings: Array<string | undefined>;
}

export type UseAggregationsResult = Array<{
  result: Result.Result;
  expression?: string | Error;
}>;

export const useAggregations = ({
  tableName,
  aggregationTypes,
  columns,
  roundings,
}: UseAggregationsProps): UseAggregationsResult => {
  const computer = useComputer();
  const [results, setResults] = useState<UseAggregationsResult>([]);

  useEffect(() => {
    aggregateMany({
      computer,
      tableName,
      aggregationTypes,
      columns,
      roundings,
    }).then(setResults);
  }, [aggregationTypes, columns, computer, roundings, tableName]);

  return results;
};
