/* eslint-disable no-use-before-define */
import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { constraints } from '@decipad/language-types';
import { hasType } from './utils';

type MapFn<T, R> = (a: T) => R;
type IteratorFn<T> = (a: T) => unknown;
type ReducerFn<T> = (initial: T, other: T) => T;

const isStream = <T>(o: unknown): o is constraints.Stream<T> =>
  hasType(o, 'stream');

export class Stream<T> implements constraints.Stream<T> {
  readonly type = 'stream';
  readonly first: T | undefined;
  readonly rest: (() => constraints.Stream<T>) | undefined;

  constructor(a: T | undefined, b: (() => constraints.Stream<T>) | undefined) {
    this.first = a;
    this.rest = b;
  }

  isEmpty() {
    return this.first == null;
  }

  iterate(f: IteratorFn<T>, j = 0, i = 0): void {
    if (i < j && !this.isEmpty()) {
      f(getDefined(this.first));
      if (this.rest != null) {
        getDefined(this.rest)().iterate(f, j, i + 1);
      }
    }
  }

  forEach(f: IteratorFn<T>) {
    if (!this.isEmpty()) {
      f(getDefined(this.first));
      if (this.rest != null) {
        getDefined(this.rest)().iterate(f);
      }
    }
  }

  foldr(f: ReducerFn<T>, initial: T): T {
    if (this.isEmpty()) {
      return initial;
    }
    return f(
      getDefined(this.first),
      this.rest?.().foldr(f, initial) ?? (EMPTY_STREAM as constraints.Stream<T>)
    );
  }

  map<R>(f: MapFn<T, R>): constraints.Stream<R> {
    if (this.isEmpty()) return EMPTY_STREAM as constraints.Stream<R>;

    const rest = getDefined(this.rest)().map(f);
    return makeStream(f(getDefined(this.first)), () =>
      (rest ?? (EMPTY_STREAM as constraints.Stream<T>)).map(f)
    );
  }

  flatMap<R extends constraints.Stream<T>>(f: MapFn<T, R>): Stream<R> {
    return this.map(f).flatten();
  }

  flatten(): constraints.Stream<T> {
    if (this.isEmpty()) return this;
    const s1 = this.first;
    if (isStream(s1)) {
      return s1.append(
        (this.rest ?? (EMPTY_STREAM as constraints.Stream<T>))().flatten()
      ) as Stream<T>;
    }
    return makeStream(this.first).append(getDefined(this.rest)().flatten());
  }

  append(s2: constraints.Stream<T>): constraints.Stream<T> {
    if (this.isEmpty()) return s2;
    return makeStream(this.first, () => {
      return getDefined(this.rest)().append(s2);
    });
  }

  interleave(s2: constraints.Stream<T>): constraints.Stream<T> {
    if (this.isEmpty()) return s2;
    return makeStream(this.first, () => {
      return s2.interleave(getDefined(this.rest)());
    });
  }

  extend(val: T): constraints.Stream<T> {
    return makeStream(val, () => this);
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const EMPTY_STREAM = new Stream<any>(undefined, undefined);

export const makeStream = <T extends ToStringable>(
  a: T,
  b: () => Stream<T> = () => EMPTY_STREAM as constraints.Stream<T>
): constraints.Stream<T> => new Stream(a, b);
