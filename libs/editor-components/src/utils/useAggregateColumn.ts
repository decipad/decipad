import {
  OneResult,
  InBlockResult,
  serializeType,
  buildType as t,
  Result,
  IdentifiedResult,
} from '@decipad/language';
import { useEffect, useMemo, useState } from 'react';
import {
  AggregateColumn,
  Aggregation,
  TableColumn,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { columnNumberDecorationFunctions } from './columnNumberDecorationFunctions';
import { columnStringDecoration } from './columnStringDecorationFunctions';
import { columnDateDecoration } from './columnDateDecorationFunctions';

const tableResultValueToAggregateColumn =
  (result: InBlockResult): AggregateColumn =>
  async (column, aggregation): Promise<Result> => {
    if (result.type.kind === 'table') {
      const columnIndex = result.type.columnNames.findIndex(
        (c) => c === column.columnName
      );
      const columnValues =
        (result.value as OneResult[][])[columnIndex] || ([] as OneResult[]);

      const a = aggregation as Aggregation<typeof column.cellType.kind>;
      if (column.cellType.kind === 'number') {
        const valueFn =
          columnNumberDecorationFunctions[a as Aggregation<'number'>];

        const value = valueFn(columnValues);
        return {
          value,
          type: serializeType(t.number()),
        };
      }
      if (column.cellType.kind === 'string') {
        return columnStringDecoration(columnValues)(
          column as TableColumn<'string'>,
          a as Aggregation<'string'>
        );
      }
      if (column.cellType.kind === 'date') {
        return columnDateDecoration(columnValues)(
          column as TableColumn<'date'>,
          a as Aggregation<'date'>
        );
      }
    }
    throw new Error('F');
  };

export const useAggregateColumn = (resultId: string): AggregateColumn => {
  const computer = useComputer();
  const [result, setResult] = useState<IdentifiedResult | Error>();
  if (result instanceof Error) throw result;
  useEffect(() => {
    const subscription = computer
      .getResultForBlock$(resultId)
      .subscribe({ next: setResult, error: setResult });
    return () => subscription.unsubscribe();
  }, [computer, resultId]);

  return useMemo(() => {
    if (!result || !result.results.length) {
      return async () => {
        throw new Error('Missing result');
      };
    }
    const lastResult = result.results[result.results.length - 1];
    return tableResultValueToAggregateColumn(lastResult);
  }, [result]);
};
