/* eslint-disable @typescript-eslint/no-this-alias */
import { getDefined } from '@decipad/utils';
import { logic } from './Logic';

type IteratorFn<T> = (a: T) => unknown;
type ReducerFn<T> = (initial: T, other: T) => T;

export class List<T> {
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

  append(s2) {
    const s1 = this;
    if (s1.is_empty()) return s2;
    else return logic.make_list(s1.first, s1.append(s2));
  }

  interleave(s2) {
    const s1 = this;
    if (s1.is_empty()) return s2;
    else return logic.make_list(s1.first, s2.interleave(s1.rest));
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
      return logic.make_list(f(this.first), _rest);
    }
  }

  extend(val) {
    return logic.make_list(val, this);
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

  walk(variable) {
    let frame = this;
    const frame0 = frame;
    if (logic.is_lvar(variable)) {
      while (!frame.is_empty()) {
        const binding = frame.first;
        if (binding.variable === variable) {
          return frame0.walk(binding.val);
        }
        frame = frame.rest;
      }
      return variable;
    } else return variable;
  }
}
