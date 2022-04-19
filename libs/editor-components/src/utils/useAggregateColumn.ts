import {
  IdentifiedResult,
  OneResult,
  InBlockResult,
  serializeType,
  buildType as t,
  Result,
} from '@decipad/language';
import { columnDecorationFunctions } from './columnDecorationFunctions';
import * as TableTypes from './tableTypes';

const tableResultValueToAggregateColumn = (
  result: InBlockResult | undefined
): TableTypes.AggregateColumn => {
  return async (column, aggregation): Promise<Result> => {
    if (result?.type.kind === 'table') {
      const columnIndex = result.type.columnNames.findIndex(
        (c) => c === column.columnName
      );

      if (column.cellType.kind === 'number') {
        const a = aggregation as keyof TableTypes.Aggregation<'number'>;
        const valueFn = columnDecorationFunctions[a];

        const r = {
          value: valueFn(
            (result.value as OneResult[][])[columnIndex] as OneResult[]
          ),
          type: serializeType(t.number()),
        } as Result;

        return r;
      }
      throw new Error('can only aggregate number cols for now');
    }
    throw new Error('unreachable');
  };
};

export const useAggregateColumn = (
  result: IdentifiedResult | null
): TableTypes.AggregateColumn => {
  const tableResult = result?.results[result.results.length - 1];
  return tableResultValueToAggregateColumn(tableResult);
};
