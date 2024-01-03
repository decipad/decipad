import { ColumnLike, Comparable } from '@decipad/column';
import { RemoteComputer, SerializedType } from '@decipad/remote-computer';
import { aggregate, type AggregationResult } from './aggregate';

interface AggregateManyProps {
  computer: RemoteComputer;
  tableName?: string;
  aggregationTypes: Array<string | undefined>;
  columns: Array<{
    type: SerializedType;
    value: ColumnLike<Comparable>;
    name: string;
  }>;
  roundings: Array<string | undefined>;
}

type AggregateManyResults = Array<AggregationResult>;

export const aggregateMany = async ({
  computer,
  tableName,
  aggregationTypes,
  columns,
  roundings,
}: AggregateManyProps): Promise<AggregateManyResults> => {
  return Promise.all(
    columns.map((column, columnIndex) => {
      return aggregate({
        computer,
        tableName,
        aggregationType: aggregationTypes[columnIndex],
        column,
        previousColumns: columns.slice(0, columnIndex),
        roundings,
      });
    })
  );
};
