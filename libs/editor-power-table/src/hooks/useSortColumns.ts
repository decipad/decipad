import { Result, Interpreter } from '@decipad/computer';
import { dequal } from 'dequal';
import { useCallback } from 'react';
import type { ColumnNames, Columns, ColumnTypes } from '../types';

export const noSortChange = Symbol('NO_CHANGE');

type UseSortColumnsResult = (
  columnMap: number[] | undefined
) => typeof noSortChange | undefined | Columns;

export const useSortColumns = (
  columnNames: ColumnNames | undefined,
  columnTypes: ColumnTypes | undefined,
  data: Interpreter.ResultTable | undefined,
  sortedColumns: Columns | undefined
): UseSortColumnsResult => {
  return useCallback(
    (columnMap) => {
      if (!columnMap || !columnNames || !columnTypes || !data) {
        return;
      }
      const sortedColumnNames = Result.ResultTransforms.applyMap(
        Result.Column.fromValues(columnNames),
        columnMap
      ).getData() as ColumnNames;

      const sortedColumnTypes = Result.ResultTransforms.applyMap(
        Result.Column.fromValues(columnTypes as unknown as Result.Comparable[]),
        columnMap
      ).getData() as unknown as ColumnTypes;

      if (sortedColumns && dequal(sortedColumns[0], sortedColumnNames)) {
        return noSortChange;
      }

      const sortedData = Result.ResultTransforms.applyMap(
        Result.Column.fromValues(data as Result.Comparable[]),
        columnMap
      ).getData() as Interpreter.ResultTable;

      return [sortedColumnNames, sortedColumnTypes, sortedData];
    },
    [columnNames, columnTypes, data, sortedColumns]
  );
};
