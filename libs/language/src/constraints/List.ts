/* eslint-disable no-underscore-dangle */
/* eslint-disable camelcase */
/* eslint-disable @typescript-eslint/no-this-alias */
import { getDefined } from '@decipad/utils';
import { ToStringable } from './types';
import { has_type } from './utils';
import { is_binding, Val } from './Binding';
import { LogicVar, is_lvar } from './LogicVar';
import { LogicList } from './LogicList';

type IteratorFn<T> = (a: T) => unknown;
type MapFn<T, R> = (a: T) => R;
type ReducerFn<T> = (initial: T, other: T) => T;

export const is_list = <T extends ToStringable>(v: unknown): v is List<T> =>
  has_type(v, 'list');

export class List<T extends ToStringable> {
  readonly type = 'list';
  first: T;
  rest: List<T> | undefined;

  constructor(a: T, b: List<T> | undefined) {
    this.first = a;
    this.rest = b;
  }
  is_empty() {
    const s = this;
    return typeof s.rest === 'undefined';
  }

  append(s2: List<T>): List<T> {
    const s1 = this;
    if (s1.is_empty()) return s2;
    else return make_list(s1.first, s1.append(s2));
  }

  interleave(s2: List<T>): List<T> {
    const s1 = this;
    if (s1.is_empty()) return s2;
    else return make_list(s1.first, s2.interleave(getDefined(s1.rest)));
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

  map<R extends ToStringable>(f: MapFn<T, R>): List<R> {
    if (this.is_empty()) return EMPTY_LIST;
    else {
      const _rest = getDefined(this.rest).map(f);
      return make_list(f(this.first), _rest);
    }
  }

  extend(val: T): List<T> {
    return make_list(val, this);
  }

  toString() {
    let str = '|';
    let s: List<T> = this;
    while (!s.is_empty()) {
      str += s.first.toString() + (getDefined(s.rest).is_empty() ? '' : '; ');
      s = getDefined(s.rest);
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
      const last = fn(l.first);
      if (last != null) {
        return last;
      }
      l = l.rest;
    } while (l && !l.is_empty());
    return undefined;
  }

  find(
    variable: LogicVar | Val | LogicList | undefined
  ): Val | LogicVar | LogicList | undefined {
    if (is_lvar(variable)) {
      const result = this.walk<Val | undefined>((binding: T) =>
        is_binding(binding) && binding.variable === variable
          ? binding.val
          : undefined
      );
      if (result == null) {
        return variable;
      }
    }
    return variable;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const EMPTY_LIST = new List<any>(undefined, undefined);

export const make_list = <T extends ToStringable>(
  a: T,
  b: List<T> = EMPTY_LIST
): List<T> => new List<T>(a, b);
