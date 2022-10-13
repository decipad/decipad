/* eslint-disable camelcase */
/* eslint-disable @typescript-eslint/no-this-alias */
import { getDefined } from '@decipad/utils';
import { logic } from './Logic';
import { has_type } from './utils';

type IteratorFn<T> = (a: T) => unknown;
type ReducerFn<T> = (initial: T, other: T) => T;

export const is_list = <T>(v: unknown): v is List<T> => has_type(v, 'list');

export class List<T> {
  readonly type = 'list';
  first: T;
  rest: List<T> | undefined;

  constructor(a: T, b: List<R> | undefined) {
    this.first = a;
    this.rest = b;
  }
  is_empty() {
    const s = this;
    return typeof s.rest === 'undefined';
  }

  append(s2) {
    const s1 = this;
    if (s1.is_empty()) return s2;
    else return make_list(s1.first, s1.append(s2));
  }

  interleave(s2) {
    const s1 = this;
    if (s1.is_empty()) return s2;
    else return make_list(s1.first, s2.interleave(s1.rest));
  }

  forEach(f: IteratorFn<T>): void {
    if (!this.is_empty()) {
      f(this.first);
      getDefined(this.rest).forEach(f);
    }
  }

  foldr(f: ReducerFn<T>, initial: T): T {
    const s = this;
    if (s.is_empty()) {
      return initial;
    } else {
      return f(s.first, getDefined(s.rest).foldr(f, initial));
    }
  }

  map(f: Fn<T>): Stream<T> {
    if (this.is_empty()) return EMPTY_STREAM;
    else {
      const _rest = getDefined(this.rest).map(f);
      return make_list(f(this.first), _rest);
    }
  }

  extend(val: T) {
    return make_list(val, this);
  }

  toString() {
    let str = '|';
    let s: List<T> | undefined = this;
    while (!s.is_empty()) {
      str += s.first.toString() + (s.rest.is_empty() ? '' : '; ');
      s = s.rest;
    }
    str += '|';
    return str;
  }

  write() {
    console.log(this.toString());
  }

  walk<R>(fn: (v: T) => R | undefined): R | undefined {
    let l: List<T> | undefined = this;
    do {
      const last = fn(this.first);
      if (last != null) {
        return last;
      }
      l = this.rest;
    } while (l && !l.is_empty());
    return undefined;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const EMPTY_LIST = new List<any>(undefined, undefined);

export const make_list = <T>(a: T, b: List<T> = EMPTY_LIST) =>
  new List<T>(a, b);
