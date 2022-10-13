/* eslint-disable camelcase */
import { getDefined } from '@decipad/utils';
import { ToStringable } from './types';
import { has_type } from './utils';

type MapFn<T, R> = (a: T) => R;
type IteratorFn<T> = (a: T) => unknown;
type ReducerFn<T> = (initial: T, other: T) => T;

const is_stream = <T extends ToStringable>(o: unknown): o is Stream<T> =>
  has_type(o, 'stream');

export class Stream<T extends ToStringable> {
  type = 'stream';
  first: T;
  rest: (() => Stream<T>) | undefined;

  constructor(a: T, b: (() => Stream<T>) | undefined) {
    this.first = a;
    this.rest = b;
  }

  is_empty() {
    const s = this;
    return typeof s.rest === 'undefined';
  }

  iterate(f: IteratorFn<T>, j = 0, i = 0): void {
    if (i < j && !this.is_empty()) {
      f(this.first);
      getDefined(this.rest)().iterate(f, j, i + 1);
    }
  }

  forEach(f: IteratorFn<T>) {
    if (!this.is_empty()) {
      f(this.first);
      getDefined(this.rest)().iterate(f);
    }
  }

  foldr(f: ReducerFn<T>, initial: T): T {
    if (this.is_empty()) {
      return initial;
    } else {
      return f(this.first, getDefined(this.rest)().foldr(f, initial));
    }
  }

  map<R extends ToStringable>(f: MapFn<T, R>): Stream<R> {
    if (this.is_empty()) return EMPTY_STREAM;
    else {
      const rest = getDefined(this.rest)().map(f);
      return make_stream(f(this.first), () => rest);
    }
  }

  flatMap<R extends Stream<T>>(f: MapFn<T, R>): R {
    return this.map(f).flatten() as unknown as R;
  }

  flatten(): Stream<T> {
    if (this.is_empty()) return this;
    else if (is_stream(this.first)) {
      const s1 = this.first;
      const s2 = getDefined(this.rest)();
      return s1.append(s2.flatten()) as Stream<T>;
    } else
      return make_stream(this.first).append(getDefined(this.rest)().flatten());
  }

  append(s2: Stream<T>): Stream<T> {
    if (this.is_empty()) return s2;
    else
      return make_stream(this.first, () => {
        return getDefined(this.rest)().append(s2);
      });
  }

  interleave(s2: Stream<T>): Stream<T> {
    if (this.is_empty()) return s2;
    else
      return make_stream(this.first, () => {
        return s2.interleave(getDefined(this.rest)());
      });
  }

  extend(val: T): Stream<T> {
    return make_stream(val, () => this);
  }

  toString() {
    let str = '(';
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let s: Stream<T> = this;
    while (!s.is_empty()) {
      str += s.first.toString() + (getDefined(s.rest)().is_empty() ? '' : ', ');
      s = getDefined(s.rest)();
    }
    str += ')';
    return str;
  }
  write() {
    console.log(this.toString());
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const EMPTY_STREAM = new Stream<any>(undefined, undefined);

export const make_stream = <T extends ToStringable>(
  a: T,
  b: () => Stream<T> = () => EMPTY_STREAM
): Stream<T> => new Stream(a, b);
