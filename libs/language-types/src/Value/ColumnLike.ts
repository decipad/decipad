import type { ColumnLike } from '@decipad/column';
import type { Value, Result, Dimension } from '@decipad/language-interfaces';

export interface ColumnLikeValue extends Value.Value, ColumnLike<Value.Value> {
  getData(): Promise<Result.OneResult>;
  lowLevelGet(...keys: number[]): Promise<Value.Value>;

  /** Useful when filtering or sorting.
   * By default the identity function is used and no index changes are assumed to exist */
  indexToLabelIndex?: (index: number) => number | Promise<number>;
  dimensions(): Promise<Dimension[]>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const isColumnLike = (thing: any): thing is ColumnLikeValue => {
  const col = thing as ColumnLikeValue;
  return typeof col === 'object' && typeof col?.lowLevelGet === 'function';
};

export const getColumnLike = (
  thing: Value.Value | undefined,
  message = 'panic: expected column-like value'
): ColumnLikeValue => {
  if (!isColumnLike(thing)) {
    console.error('expected column-like value', thing);
    throw new Error(message);
  }
  return thing;
};
