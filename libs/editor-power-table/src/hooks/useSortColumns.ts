import { Result, Interpreter } from '@decipad/computer';
import { dequal } from 'dequal';
import { useCallback } from 'react';
import type { ColumnNames, Columns, ColumnTypes } from '../types';

export const NO_SORT_CHANGE = Symbol('NO_CHANGE');

type UseSortColumnsResult = (
  columnMap: number[] | undefined
) => typeof NO_SORT_CHANGE | undefined | Columns;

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

      const sortedData = Result.ResultTransforms.applyMap(
        Result.Column.fromValues(data as Result.Comparable[]),
        columnMap
      ).getData() as Interpreter.ResultTable;

      if (
        sortedColumns &&
        dequal(sortedColumns[0], sortedColumnNames) &&
        dequal(sortedColumns[1], sortedColumnTypes) &&
        dequal(sortedColumns[2], sortedData)
      ) {
        return NO_SORT_CHANGE;
      }

      return [sortedColumnNames, sortedColumnTypes, sortedData];
    },
    [columnNames, columnTypes, data, sortedColumns]
  );
};
