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
  if (tableResult) resolv.current!(tableResult);
  return tableResultValueToAggregateColumn(promise);
};
