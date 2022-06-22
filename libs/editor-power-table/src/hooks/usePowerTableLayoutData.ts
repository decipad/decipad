import { useMemo } from 'react';
import { Interpreter, SerializedType, Result } from '@decipad/computer';
import { BehaviorSubject } from 'rxjs';
import { DataGroup } from '../types';

const { Column, ResultTransforms } = Result;

const smartRow = (
  columns: [SerializedType[], Result.ColumnLike<Result.Comparable>[], string[]],
  columnIndex: number,
  parentHighlight$?: BehaviorSubject<boolean>
): DataGroup => {
  const [types, values, names] = columns;
  const [type, ...restTypes] = types;
  const [value, ...restValues] = values;
  const [columnName, ...restNames] = names;
  const column = {
    type,
    value,
  };

  return {
    elementType: 'smartrow',
    children:
      restTypes.length && restValues.length && restNames.length
        ? [
            smartRow(
              [restTypes, restValues, restNames],
              columnIndex + 1,
              parentHighlight$
            ),
          ]
        : [],
    column,
    columnIndex,
    parentHighlight$,
    columnName,
  };
};

export const group = (
  columnData: Result.ColumnLike<Result.Comparable>[],
  columnTypes: SerializedType[],
  columnNames: string[],
  columnIndex: number,
  parentHighlight$?: BehaviorSubject<boolean>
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
    const selfHighlight$ = new BehaviorSubject<boolean>(false);
    const sRow =
      columnIndex > 0 &&
      (!restDataSlice || !restDataSlice[0] || restDataSlice[0].rowCount < 2)
        ? undefined
        : smartRow(
            [restOfTypes, restDataSlice, columnNames.slice(1)],
            columnIndex + 1,
            selfHighlight$
          );

    return {
      elementType: 'group',
      value,
      type,
      children: [
        ...group(
          restDataSlice,
          restOfTypes,
          columnNames.slice(1),
          columnIndex + 1,
          selfHighlight$
        ),
        sRow,
      ].filter(Boolean) as DataGroup[],
      columnIndex,
      selfHighlight$,
      parentHighlight$,
    };
  });
};

export const layoutPowerData = (
  columns: Interpreter.ResultTable,
  columnTypes: SerializedType[],
  columnNames: string[]
) => {
  const sortableColumns = columns.map((column) =>
    Column.fromValues(column as Result.Comparable[])
  );
  return group(sortableColumns, columnTypes, columnNames, 0).concat(
    smartRow([columnTypes, sortableColumns, columnNames], 0)
  );
};

export const usePowerTableLayoutData = (
  data: Interpreter.ResultTable,
  columnTypes: SerializedType[],
  columnNames: string[] = []
): DataGroup[] => {
  return useMemo(
    () => layoutPowerData(data, columnTypes, columnNames),
    [data, columnTypes, columnNames]
  );
};
