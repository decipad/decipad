import { getOnly } from '@decipad/utils';
import type { ColumnLike, Value } from '../value';
import { materialize } from './materialize';
import type { Dimension, MinimalHypercube } from './types';

/**
 * A reference to "previous" which can only be materialized when the column is finished evaluating (but can exist before this event).
 *
 * The use case is when evaluating
 *
 * ```
 * Table.Column = previous(0) + 1
 * ```
 *
 * Assuming `Table` has 3 rows, the operational graph is as follows
 *
 * ```
 * Column = [Row1, Row2, Row3]
 * Row1 = 0 + 1  // the argument to previous is 0
 * Row2 = Column[0] + 1
 * Row3 = Column[1] + 1
 * ```
 *
 * It looks cyclical (Column depends on rows, and they depend on it), but it's not.
 * Iteratively evaluating the rows, we get the previous every time.
 */
export class ProgressivePrevious implements MinimalHypercube {
  dimensions: Dimension[];
  fromColumn: ColumnLike | undefined;
  rowCount: number;
  initialValue: Value;

  cache: (Value | undefined)[] = [];

  constructor(initialValue: Value, rowCount: number) {
    this.initialValue = initialValue;
    this.rowCount = rowCount;
    this.dimensions = [{ dimensionLength: rowCount }];
  }

  ensureReadyToMaterialize() {
    if (!this.fromColumn) {
      throw new Error('panic: Self-referential expression');
    }

    return this.fromColumn;
  }

  makeReadyToMaterialize(v: ColumnLike) {
    this.fromColumn = v;
  }

  lowLevelGet(...keys: number[]) {
    const originalColumn = this.ensureReadyToMaterialize();

    const key = getOnly(keys);

    if (key < 0 || key >= this.rowCount) {
      throw new Error('panic: out of bounds');
    }

    if (key === 0) {
      return this.initialValue;
    } else {
      this.cache[key] ??= originalColumn.atIndex(key - 1);
      return this.cache[key] as Value;
    }
  }

  get values() {
    this.ensureReadyToMaterialize();

    return Array.from({ length: this.rowCount }, (_, i) => this.lowLevelGet(i));
  }

  atIndex(i: number): Value {
    this.ensureReadyToMaterialize();

    return this.lowLevelGet(i);
  }

  getData() {
    this.ensureReadyToMaterialize();

    return materialize(this);
  }
}
