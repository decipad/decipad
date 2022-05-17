import { useMemo } from 'react';
import { Interpreter, SerializedType, Result } from '@decipad/computer';
import { PowerTableDataLayout } from '../types';

const { Column, ResultTransforms } = Result;

const layoutPowerData = (
  columns: Interpreter.ResultTable,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  console.log({ columns });
  if (columns.length < 1) {
    return [];
  }
  const firstColumnValues = columns[0];
  console.log('firstColumnValues:', firstColumnValues);
  const firstCol = new Column(firstColumnValues as Result.Comparable[]);
  const sortMap = ResultTransforms.sortMap(firstCol);
  const sortedColumn = ResultTransforms.applyMap(firstCol, sortMap);
  const slices = ResultTransforms.contiguousSlices(sortedColumn);
  return slices.map(([sliceStartIndex, sliceEndIndex]) => ({
    value: firstColumnValues[sliceStartIndex],
    type: columnTypes[0],
    rowSpan: sliceEndIndex - sliceStartIndex,
    rest: layoutPowerData(columns.slice(1), columnTypes.slice(1)),
  }));
};

export const usePowerTableLayoutData = (
  data: Interpreter.ResultTable,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  return useMemo(() => layoutPowerData(data, columnTypes), [data, columnTypes]);
};
