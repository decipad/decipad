import { Val } from './types';
import { LogicVar } from './LogicVar';

type IteratorFn<T> = (a: T) => unknown;
type MapFn<T, R> = (a: T) => R;
type ReducerFn<T> = (initial: T, other: T) => T;

export type FlattenList<Arr, Depth extends number = 20> = {
  done: Arr;
  recur: Arr extends List<infer InnerArr>
    ? FlattenList<
        InnerArr,
        [
          -1,
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          10,
          11,
          12,
          13,
          14,
          15,
          16,
          17,
          18,
          19,
          20
        ][Depth]
      >
    : Arr;
}[Depth extends -1 ? 'done' : 'recur'];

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
  flatten(): List<FlattenList<T, 20>>;
  extend(val: T): List<T>;
  walk<R>(fn: (v: T) => R | undefined): R | undefined;
  find(variable: LogicVar | Val | undefined): Val | LogicVar | undefined;
  filter(filterFn: (v: T) => boolean): List<T>;

  toString(first?: boolean): string;
}
