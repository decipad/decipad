import type { SlicesMap } from '@decipad/column';
import { all } from '@decipad/generator-utils';
import { compare } from '../compare';
import { ColumnLikeValue, Value } from './types';
import { createColumnSlice } from '../lazy';
import { FilteredColumn, MappedColumn } from './Value';

export const sortMap = async (col: ColumnLikeValue): Promise<number[]> => {
  const unsortedIndexes = Array.from(
    { length: await col.rowCount() },
    (_, i) => i
  );
  const allElements = await all(col.values());
  return unsortedIndexes.sort((aIndex, bIndex) =>
    compare(allElements[aIndex], allElements[bIndex])
  );
};

export const sort = async (col: ColumnLikeValue): Promise<ColumnLikeValue> =>
  MappedColumn.fromColumnValueAndMap(col, await sortMap(col));

export const unique = async (
  col: ColumnLikeValue
): Promise<ColumnLikeValue> => {
  const sorted = await sort(col);
  const slices = (await contiguousSlices(sorted)).map(([index]) => index);
  return applyMap(sorted, slices);
};

export const reverseMap = async (col: ColumnLikeValue): Promise<number[]> => {
  const length = await col.rowCount();
  return Array.from({ length }, (_, i) => length - i - 1);
};

export const reverse = async (col: ColumnLikeValue): Promise<ColumnLikeValue> =>
  MappedColumn.fromColumnValueAndMap(col, await reverseMap(col));

export const slice = (
  col: ColumnLikeValue,
  begin: number,
  end: number
): Promise<ColumnLikeValue> => createColumnSlice(col, begin, end);

export const applyMap = (
  col: ColumnLikeValue,
  map: number[]
): Promise<ColumnLikeValue> => MappedColumn.fromColumnValueAndMap(col, map);

export const applyFilterMap = (
  col: ColumnLikeValue,
  map: boolean[]
): ColumnLikeValue => FilteredColumn.fromColumnValueAndMap(col, map);

export const contiguousSlices = async (
  column: ColumnLikeValue
): Promise<SlicesMap> => {
  const slices: SlicesMap = [];
  let lastValue: Value | undefined;
  let nextSliceBeginsAt = 0;

  let rowIndex = -1;
  for await (const currentValue of column.values()) {
    rowIndex += 1;
    if (lastValue != null && (await compare(lastValue, currentValue)) !== 0) {
      // at the beginning of a new slice
      slices.push([nextSliceBeginsAt, rowIndex - 1]);
      nextSliceBeginsAt = rowIndex;
    }
    lastValue = currentValue;
  }
  const rowCount = rowIndex + 1;

  if (nextSliceBeginsAt <= rowCount - 1) {
    slices.push([nextSliceBeginsAt, rowCount - 1]);
  }

  return slices;
};
