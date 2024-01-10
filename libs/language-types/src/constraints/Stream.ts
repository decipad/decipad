import { ToStringable } from './types';

type MapFn<T, R> = (a: T) => R;
type IteratorFn<T> = (a: T) => unknown;
type ReducerFn<T> = (initial: T, other: T) => T;

export interface Stream<T extends ToStringable> {
  type: 'stream';
  readonly first: T;
  readonly rest: (() => Stream<T>) | undefined;

  isEmpty(): boolean;
  iterate(f: IteratorFn<T>, j?: number, i?: number): void;
  forEach(f: IteratorFn<T>): void;
  foldr(f: ReducerFn<T>, initial: T): T;
  map<R extends ToStringable>(f: MapFn<T, R>): Stream<R>;
  flatMap<R extends Stream<T>>(f: MapFn<T, R>): R;
  flatten(): Stream<T>;
  append(s2: Stream<T>): Stream<T>;
  interleave(s2: Stream<T>): Stream<T>;
  extend(val: T): Stream<T>;
}
