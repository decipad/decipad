import { ToStringable, Val } from './types';
import { LogicVar } from './LogicVar';

type IteratorFn<T> = (a: T) => unknown;
type MapFn<T, R> = (a: T) => R;
type ReducerFn<T> = (initial: T, other: T) => T;

export interface List<T extends ToStringable> {
  readonly type: 'list';
  readonly first: T;
  readonly rest: List<T> | undefined;

  isEmpty(): boolean;
  append(s2: List<T>): List<T>;
  interleave(s2: List<T>): List<T>;
  forEach(f: IteratorFn<T>): void;
  foldr(f: ReducerFn<T>, initial: T): T;
  map<R extends ToStringable>(f: MapFn<T, R>): List<R>;
  extend(val: T): List<T>;
  walk<R>(fn: (v: T) => R | undefined): R | undefined;
  find(variable: LogicVar | Val | undefined): Val | LogicVar | undefined;
}
