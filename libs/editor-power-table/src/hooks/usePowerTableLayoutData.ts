import { useMemo } from 'react';
import { Interpreter, SerializedType, Result } from '@decipad/computer';
import { PowerTableDataLayout, RowLayout } from '../types';

const { Column, ResultTransforms } = Result;

const sumRowSpan = (sum: number, row: RowLayout): number => {
  return sum + row.rowSpan;
};

export const layoutPower = (
  columnData: Column<Result.Comparable>,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  if (columnData.length < 1) {
    return [];
  }
  const sortMap = ResultTransforms.sortMap(
    firstCol as Result.Column<Result.Comparable>
  );
  const sortedColumn = ResultTransforms.applyMap(firstCol, sortMap);
  const slices = ResultTransforms.contiguousSlices(sortedColumn);

  slices.map((slice) => {
    const value = sortedColumn.atIndex(sliceBegin);
    const rest = layoutPowerData(slice, columnTypes.slice(1));
    return {
      value,
      type: columnTypes[0],
      rest,
      rowSpan: 1 + rest.reduce(sumRowSpan, 0),
    };
  });
};

export const layoutPowerData = (
  columns: Interpreter.ResultTable,
  columnTypes: SerializedType[]
) => {
  const cols = columns.map(
    (column) => new Column<Result.Comparable>(column as Result.Comparable[])
  );
  return layoutPower(cols, columnTypes);
};

export const usePowerTableLayoutData = (
  data: Interpreter.ResultTable,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  return useMemo(() => layoutPowerData(data, columnTypes), [data, columnTypes]);
};
