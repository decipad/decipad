/* eslint-disable no-use-before-define */
import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import { hasType } from './utils';

type MapFn<T, R> = (a: T) => R;
type IteratorFn<T> = (a: T) => unknown;
type ReducerFn<T> = (initial: T, other: T) => T;

export const isStream = <T>(o: unknown): o is logic.Stream<T> =>
  hasType(o, 'stream');

export class Stream<T> implements logic.Stream<T> {
  readonly type = 'stream';
  readonly first: T | undefined;
  readonly rest: (() => logic.Stream<T>) | undefined;

  constructor(a: T | undefined, b: (() => logic.Stream<T>) | undefined) {
    this.first = a;
    this.rest = b;
  }

  isEmpty() {
    return this.first == null;
  }

  forEach(f: IteratorFn<T>) {
    if (!this.isEmpty()) {
      f(getDefined(this.first));
      if (this.rest != null) {
        getDefined(this.rest)().forEach(f);
      }
    }
  }

  foldr(f: ReducerFn<T>, initial: T): T {
    if (this.isEmpty()) {
      return initial;
    }
    return f(
      getDefined(this.first),
      this.rest?.().foldr(f, initial) ?? initial
    );
  }

  map<R>(f: MapFn<T, R>): logic.Stream<R> {
    if (this.isEmpty()) return EMPTY_STREAM as logic.Stream<R>;

    return makeStream(
      f(getDefined(this.first)),
      () => this.rest?.().map(f) ?? (EMPTY_STREAM as logic.Stream<R>)
    );
  }

  flatten(): logic.Stream<logic.FlattenStream<T>> {
    if (this.isEmpty())
      return this as unknown as logic.Stream<logic.FlattenStream<T>>;
    const s1 = this.first;
    if (isStream(s1)) {
      return s1.append(
        (this.rest?.() ?? (EMPTY_STREAM as logic.Stream<T>)).flatten()
      ) as logic.Stream<logic.FlattenStream<T>>;
    }
    return makeStream(this.first).append(
      (this.rest?.() ?? EMPTY_STREAM).flatten()
    ) as logic.Stream<logic.FlattenStream<T>>;
  }

  flatMap<R extends logic.Stream<T>>(
    f: MapFn<T, R>
  ): logic.Stream<logic.FlattenStream<R>> {
    return this.map(f).flatten();
  }

  append(s2: logic.Stream<T>): logic.Stream<T> {
    if (this.isEmpty()) return s2;
    return makeStream(this.first, () => {
      return (this.rest ? this.rest() : EMPTY_STREAM).append(s2);
    });
  }

  interleave(s2: logic.Stream<T>): logic.Stream<T> {
    if (this.isEmpty()) return s2;
    return makeStream(this.first, () => {
      return s2.interleave(
        this.rest != null ? this.rest() : (EMPTY_STREAM as logic.Stream<T>)
      );
    });
  }

  extend(val: T): logic.Stream<T> {
    return makeStream(val, () => this as logic.Stream<T>);
  }

  toString(): string {
    if (this.isEmpty()) return '';
    const rest = this.rest?.();
    return `${this.first}${
      rest == null || rest.isEmpty() ? '' : `,${rest.toString()}`
    }`;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const EMPTY_STREAM = new Stream<any>(undefined, undefined);

export const makeStream = <T>(
  a: T | undefined,
  b?: (() => logic.Stream<T>) | undefined
): logic.Stream<T> => new Stream(a, b);
