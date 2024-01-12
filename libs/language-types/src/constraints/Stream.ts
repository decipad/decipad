type MapFn<T, R> = (a: T) => R;
type IteratorFn<T> = (a: T) => unknown;
type ReducerFn<T> = (initial: T, other: T) => T;

export type FlattenStream<Arr, Depth extends number> = {
  done: Arr;
  recur: Arr extends Stream<infer InnerArr>
    ? FlattenStream<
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

export interface Stream<T> {
  type: 'stream';
  readonly first: T | undefined;
  readonly rest: (() => Stream<T>) | undefined;

  isEmpty(): boolean;
  iterate(f: IteratorFn<T>, j?: number, i?: number): void;
  forEach(f: IteratorFn<T>): void;
  foldr(f: ReducerFn<T>, initial: T): T;
  map<R>(f: MapFn<T, R>): Stream<R>;
  flatMap<R extends Stream<T>>(f: MapFn<T, R>): R;
  flatten(): Stream<FlattenStream<T, 20>>;
  append(s2: Stream<T>): Stream<T>;
  interleave(s2: Stream<T>): Stream<T>;
  extend(val: T): Stream<T>;
}
