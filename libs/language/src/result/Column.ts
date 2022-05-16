/* eslint-disable no-underscore-dangle */
import { getDefined } from '@decipad/utils';
import { Comparable } from '../interpreter/compare-values';

export type { Comparable };

export interface ColumnLike {
  values: Comparable[];
  atIndex(i: number): Comparable;
  rowCount: number;
  getData(): Comparable[];
}

export class Column implements ColumnLike {
  readonly _values: Comparable[];

  constructor(values: Comparable[]) {
    this._values = values;
  }
  atIndex(i: number): Comparable {
    return getDefined(this.values[i], `index ${i} out of bounds`);
  }
  getData(): Comparable[] {
    return this.values;
  }

  get values() {
    return this._values;
  }
  get rowCount() {
    return this._values.length;
  }

  /**
   * Create a column from the values inside. Empty columns return a special value.
   */
  public static fromValues(values: Comparable[]): ColumnLike {
    return new Column(values);
  }
}
