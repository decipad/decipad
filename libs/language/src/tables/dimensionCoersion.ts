import { produce } from 'immer';
import { Type, build as t } from '../type';
import { linearizeType } from '../dimtools/common';
import { dimSwapTypes, dimSwapValues } from '../dimtools';
import { Column, ColumnLike, isColumnLike, Value } from '../value';

/**
 * This module specifies how tables work with 0-dimensional and 2+ dimensional columns.
 *
 * Here's how they work!
 *
 * ```
 * Table.MoreColumn = ...  # Exact same semantics as defining a column inside the {}
 * Table = { A = 1 }  # Has 1 row
 * Table = { Sizer = [1, 2, 3], A = 1 }  # A turns into [1, 2, 3]
 * Table = { A = 1, Sizer = [1, 2, 3] }  # Crash! Inconsistent column sizes
 * Table = { ...OtherTable }  # Gains same length as OtherTable, same index (not well tested)
 * Table = { ...Cols, TwoD = Table.Nums * OtherTable.Nums }  # TwoD indexed by [Table, OtherTable.Nums]
 * Table = { ...Cols, TwoD = OtherTable.Nums * Table.Nums }  # Same as above even though the operation would've flipped dims
 * ```
 */

/** Make {type} columnar and place {indexName} on top if {type} more than 1D */
export const coerceTableColumnTypeIndices = (type: Type, indexName: string) => {
  if (type.columnSize == null) {
    // Because we're so very nice, allow `Column = 1` as syntax sugar.
    return t.column(type, 'unknown', indexName);
  } else if (linearizeType(type).some((t) => t.indexedBy === indexName)) {
    return dimSwapTypes(indexName, type);
  } else {
    // We want our table index on top
    return produce(type, (t) => {
      t.indexedBy = indexName;
    });
  }
};

export const coerceTableColumnIndices = (
  type: Type,
  value: ColumnLike | Value,
  indexName: string,
  tableLength: number
): ColumnLike => {
  if (!isColumnLike(value)) {
    return Column.fromValues(repeat(value, tableLength));
  } else if (linearizeType(type).some((t) => t.indexedBy === indexName)) {
    return dimSwapValues(indexName, type, value);
  } else {
    return value;
  }
};

const repeat = <T>(value: T, length: number) =>
  Array.from({ length }, () => value);
