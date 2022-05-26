import { useMemo } from 'react';
import { Interpreter, SerializedType, Result } from '@decipad/computer';
import { zip } from 'lodash';
import { DataGroup } from '../types';

const { Column, ResultTransforms } = Result;

function toData<T>(column: Result.ColumnLike<T>): T[] {
  return column.values;
}

export const group = (
  columnData: Result.ColumnLike<Result.Comparable>[],
  columnTypes: SerializedType[]
): DataGroup[] => {
  if (columnData.length !== columnTypes.length) {
    throw new Error(
      `number of columns differs from number of types: ${columnData.length} and ${columnTypes.length}`
    );
  }
  if (columnData.length < 1) {
    return [];
  }
  const [firstColumn, ...restOfColumns] = columnData;
  const [type, ...restOfTypes] = columnTypes;

  const sortMap = ResultTransforms.sortMap(firstColumn);
  const sortedFirstColumn = ResultTransforms.applyMap(firstColumn, sortMap);
  const sortedRestOfColumns = restOfColumns.map((column) =>
    ResultTransforms.applyMap(column, sortMap)
  );
  const slices = ResultTransforms.contiguousSlices(sortedFirstColumn);

  return slices.map(([start, end]): DataGroup => {
    const value = sortedFirstColumn.atIndex(start);
    const restDataSlice = sortedRestOfColumns.map((column) =>
      ResultTransforms.slice(column, start, end + 1)
    );
    return {
      value,
      type,
      children: group(restDataSlice, restOfTypes),
      restColumns: zip(restOfTypes, restDataSlice.map(toData)).map(
        ([t, v]) => ({ type: t, value: v } as Result.Result)
      ),
    };
  });
};

export const layoutPowerData = (
  columns: Interpreter.ResultTable,
  columnTypes: SerializedType[]
) => {
  const sortableColumns = columns.map((column) =>
    Column.fromValues(column as Result.Comparable[])
  );
  return group(sortableColumns, columnTypes);
};

export const usePowerTableLayoutData = (
  data: Interpreter.ResultTable,
  columnTypes: SerializedType[]
): DataGroup[] => {
  return useMemo(() => layoutPowerData(data, columnTypes), [data, columnTypes]);
};
