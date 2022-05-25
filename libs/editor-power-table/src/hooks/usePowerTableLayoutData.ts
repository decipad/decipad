import { useMemo } from 'react';
import { Interpreter, SerializedType, Result } from '@decipad/computer';
import { zip } from 'lodash';
import { PowerTableDataLayout, RowLayout } from '../types';

interface UsePowerTableLayoutDataReturnType {
  layout: PowerTableDataLayout;
}

const { Column, ResultTransforms } = Result;

const sumRowSpans = (sum: number, row: RowLayout): number => {
  return sum + row.headerRowSpan + row.smartRowRowSpan;
};

function toData<T>(column: Result.ColumnLike<T>): T[] {
  return column.values;
}

export const layoutPower = (
  columnData: Result.ColumnLike<Result.Comparable>[],
  columnTypes: SerializedType[]
): PowerTableDataLayout => {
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
  const sortedColumn = ResultTransforms.applyMap(firstColumn, sortMap);
  const slices = ResultTransforms.contiguousSlices(sortedColumn);
  const sortedRestOfColumns = restOfColumns.map((column) =>
    ResultTransforms.applyMap(column, sortMap)
  );

  return slices.map(([start, end]): RowLayout => {
    const value = sortedColumn.atIndex(start);
    const restDataSlice = sortedRestOfColumns.map((column) =>
      ResultTransforms.slice(column, start, end + 1)
    );
    const rest = layoutPower(restDataSlice, restOfTypes);
    const subordinateRowSpan = rest.reduce(sumRowSpans, 0);
    const smartRowRowSpan = restDataSlice.length > 0 ? 1 : 0;
    const headerRowSpan = subordinateRowSpan + smartRowRowSpan || 1;
    return {
      headerRowSpan,
      smartRowRowSpan,
      value,
      type,
      rest,
      restColumns: zip(restOfTypes, restDataSlice.map(toData)).map(
        ([t, v]) => ({ type: t, value: v })
      ) as Array<Result.Result>,
    };
  });
};

const sliceLayout = (
  layout: PowerTableDataLayout,
  rowOffset = 0
): PowerTableDataLayout => {
  for (const row of layout) {
    sliceLayout(row.rest, rowOffset);
    row.firstRow = rowOffset;
    // eslint-disable-next-line no-param-reassign
    rowOffset += row.headerRowSpan;
    row.lastRow = rowOffset - 1;
  }
  return layout;
};

export const layoutPowerData = (
  columns: Interpreter.ResultTable,
  columnTypes: SerializedType[]
) => {
  const columnColumns = columns.map(
    (column) => new Column<Result.Comparable>(column as Result.Comparable[])
  );
  return { layout: sliceLayout(layoutPower(columnColumns, columnTypes)) };
};

export const usePowerTableLayoutData = (
  data: Interpreter.ResultTable,
  columnTypes: SerializedType[]
): UsePowerTableLayoutDataReturnType => {
  return useMemo(() => layoutPowerData(data, columnTypes), [data, columnTypes]);
};
