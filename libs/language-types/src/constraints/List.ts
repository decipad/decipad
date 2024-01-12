import { Val } from './types';
import { LogicVar } from './LogicVar';

type IteratorFn<T> = (a: T) => unknown;
type MapFn<T, R> = (a: T) => R;
type ReducerFn<T> = (initial: T, other: T) => T;

export interface List<T> {
  readonly type: 'list';
  readonly first: T | undefined;
  readonly rest: List<T> | undefined;

  isEmpty(): boolean;
  append(s2: List<T>): List<T>;
  interleave(s2: List<T>): List<T>;
  forEach(f: IteratorFn<T>): void;
  foldr(f: ReducerFn<T>, initial: T): T;
  map<R>(f: MapFn<T, R>): List<R>;
  flatten(): List<T>;
  extend(val: T): List<T>;
  walk<R>(fn: (v: T) => R | undefined): R | undefined;
  find(variable: LogicVar | Val | undefined): Val | LogicVar | undefined;
}
