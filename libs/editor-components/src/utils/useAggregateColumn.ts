import {
  IdentifiedResult,
  OneResult,
  InBlockResult,
  serializeType,
  buildType as t,
  Result,
} from '@decipad/language';
import { useRef, useState } from 'react';
import { columnDecorationFunctions } from './columnDecorationFunctions';
// import { columnStringDecoration } from './columnStringDecorationFunctions';
import * as TableTypes from './tableTypes';

const tableResultValueToAggregateColumn = (
  resultPromise: Promise<InBlockResult>
): TableTypes.AggregateColumn => {
  return async (column, aggregation): Promise<Result> => {
    const result = await resultPromise;
    if (result.type.kind === 'table') {
      const columnIndex = result.type.columnNames.findIndex(
        (c) => c === column.columnName
      );
      const columnValues =
        (result.value as OneResult[][])[columnIndex] || ([] as OneResult[]);

      if (column.cellType.kind === 'number') {
        const a = aggregation as keyof TableTypes.Aggregation<'number'>;
        const valueFn = columnDecorationFunctions[a];
        return {
          value: valueFn(columnValues),
          type: serializeType(t.number()),
        } as Result;
      }
      // if (column.cellType.kind === 'string') {
      // const value = columnStringDecoration(columnValues);
      return {
        value: '',
        type: serializeType(t.string()),
      } as Result;
      // }
      // throw new Error('can only aggregate number cols for now');
    }
    throw new Error('F');
  };
};

export const useAggregateColumn = (
  result: IdentifiedResult | null
): TableTypes.AggregateColumn => {
  const resolv = useRef<(res: InBlockResult) => void>();
  const [promise] = useState(
    () =>
      new Promise<InBlockResult>((resolve) => {
        resolv.current = resolve;
      })
  );
  const tableResult = result?.results[result.results.length - 1];
  if (tableResult) resolv.current?.(tableResult);
  return tableResultValueToAggregateColumn(promise);
};
