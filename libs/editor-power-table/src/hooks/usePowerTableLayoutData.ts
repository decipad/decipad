import { useMemo } from 'react';
import { SerializedType, Result } from '@decipad/computer';
import { PowerTableInput, PowerTableDataLayout } from '../types';

const { Column, ResultTransforms } = Result;

const layoutPowerData = (
  columns: PowerTableInput,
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
  return slices.map(([sliceStartIndex, sliceEndIndex]) => ({
    value: firstColumnValues[sliceStartIndex],
    type: columnTypes[0],
    rowSpan: sliceEndIndex - sliceStartIndex,
    rest: layoutPowerData(columns.slice(1), columnTypes.slice(1)),
  }));
};

export const usePowerTableLayoutData = (
  data: PowerTableInput,
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
  return useMemo(() => layoutPowerData(data, columnTypes), [columnTypes, data]);
};
