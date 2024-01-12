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

  map<R>(f: MapFn<T, R>): constraints.Stream<R> {
    if (this.isEmpty()) return EMPTY_STREAM as constraints.Stream<R>;

    return makeStream(
      f(getDefined(this.first)),
      () => this.rest?.().map(f) ?? (EMPTY_STREAM as constraints.Stream<R>)
    );
  }

  flatten(): constraints.Stream<constraints.FlattenStream<T>> {
    if (this.isEmpty())
      return this as unknown as constraints.Stream<
        constraints.FlattenStream<T>
      >;
    const s1 = this.first;
    if (isStream(s1)) {
      return s1.append(
        (this.rest?.() ?? (EMPTY_STREAM as constraints.Stream<T>)).flatten()
      ) as constraints.Stream<constraints.FlattenStream<T>>;
    }
    return makeStream(this.first).append(
      (this.rest?.() ?? EMPTY_STREAM).flatten()
    ) as constraints.Stream<constraints.FlattenStream<T>>;
  }

  flatMap<R extends constraints.Stream<T>>(
    f: MapFn<T, R>
  ): constraints.FlattenStream<constraints.Stream<R>> {
    return this.map(f).flatten() as constraints.FlattenStream<
      constraints.Stream<R>
    >;
  }

  append(s2: constraints.Stream<T>): constraints.Stream<T> {
    if (this.isEmpty()) return s2;
    return makeStream(this.first, () => {
      return (this.rest ? this.rest() : EMPTY_STREAM).append(s2);
    });
  }

  interleave(s2: constraints.Stream<T>): constraints.Stream<T> {
    if (this.isEmpty()) return s2;
    return makeStream(this.first, () => {
      return s2.interleave(
        this.rest != null
          ? this.rest()
          : (EMPTY_STREAM as constraints.Stream<T>)
      );
    });
  }

  extend(val: T): constraints.Stream<T> {
    return makeStream(val, () => this as constraints.Stream<T>);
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
  b?: (() => constraints.Stream<T>) | undefined
): constraints.Stream<T> => new Stream(a, b);
