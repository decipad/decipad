// Accumulate values into a list by consuming an async iterable.

import { ColumnLikeValue, Value } from '../value';
import { Realm } from './Realm';

export const CURRENT_COLUMN_SYMBOL = Symbol('current column');

// Accumulates values into an array by consuming async iterable of values.
// Manages realm.previousValue too.
export const mapWithPrevious = async (
  realm: Realm,
  otherColumns: Map<string, ColumnLikeValue>,
  iter: () => AsyncIterable<Value>,
  rowCount?: number
) => {
  const ret: Value[] = new Array(rowCount);

  // mapWithPrevious can be called again during iter()
  // For example with nested `given`
  const savedPreviousRow = realm.previousRow;
  realm.previousRow = null;

  let i = -1;
  for await (const result of iter()) {
    i += 1;
    const previousRow = new Map<string | symbol, Value>();
    otherColumns.forEach((value, key) => {
      previousRow.set(key, value.values[ret.length]);
    });

    ret[i] = result;
    previousRow.set(CURRENT_COLUMN_SYMBOL, result);
    realm.previousRow = previousRow;
  }

  realm.previousRow = savedPreviousRow;

  return ret;
};
