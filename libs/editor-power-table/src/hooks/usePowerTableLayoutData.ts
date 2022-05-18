import { useMemo } from 'react';
import { Interpreter, SerializedType, Result } from '@decipad/computer';
import { PowerTableDataLayout, RowLayout } from '../types';

const { Column, ResultTransforms } = Result;

const sumRowSpan = (sum: number, row: RowLayout): number => {
  return sum + row.rowSpan;
};

export const layoutPowerData = (
  columns: Interpreter.ResultTable,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  if (columns.length < 1) {
    return [];
  }
  const firstColumnValues = columns[0];
  const firstCol = new Column(firstColumnValues as Result.Comparable[]);
  const sortMap = ResultTransforms.sortMap(firstCol);
  const sortedColumn = ResultTransforms.applyMap(firstCol, sortMap);
  const slices = ResultTransforms.contiguousSlices(sortedColumn);
  console.log('slices:', slices);
  return slices.map(([sliceBegin, sliceEnd]) => {
    const value = sortedColumn.atIndex(sliceBegin);
    const rest = layoutPowerData(
      slice,
      columnTypes.slice(1, sliceEndIndex + 1)
    );
    return {
      value,
      type: columnTypes[0],
      rest,
      rowSpan: 1 + rest.reduce(sumRowSpan, 0),
    };
  });
};

export const usePowerTableLayoutData = (
  data: Interpreter.ResultTable,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  return useMemo(() => layoutPowerData(data, columnTypes), [data, columnTypes]);
};
