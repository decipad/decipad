/* eslint-disable no-use-before-define */
/* eslint-disable @typescript-eslint/no-this-alias */
import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import { isBinding } from './Binding';
import { isLvar } from './LogicVar';
import { hasType } from './utils';
import indentString from 'indent-string';

type IteratorFn<T> = (a: T) => unknown;
type MapFn<T, R> = (a: T) => R;
type ReducerFn<T> = (initial: T, other: T) => T;

const isList = <T>(o: unknown): o is logic.List<T> => hasType(o, 'list');

export class List<T> implements logic.List<T | undefined> {
  readonly type = 'list';
  first: T | undefined;
  rest: logic.List<T> | undefined;

  constructor(a: T | undefined, b: logic.List<T> | undefined) {
    this.first = a;
    this.rest = b;
  }
  isEmpty() {
    return this.first == null;
  }

  append(s2: logic.List<T>): logic.List<T> {
    const s1 = this;
    if (s1.isEmpty()) return s2;
    if (s2.isEmpty()) return s1;
    return makeList(getDefined(s1.first), getDefined(s1.rest).append(s2));
  }

  interleave(s2: logic.List<T>): logic.List<T> {
    if (this.isEmpty()) return s2;
    return makeList(
      getDefined(this.first),
      s2.interleave(this.rest ?? (EMPTY_LIST as logic.List<T>))
    );
  }

  forEach(f: IteratorFn<T>): void {
    if (!this.isEmpty()) {
      f(getDefined(this.first));
      this.rest?.forEach(f);
    }
  }

  foldr(f: ReducerFn<T>, initial: T): T {
    if (this.isEmpty()) {
      return initial;
    }
    return f(
      getDefined(this.first),
      (this.rest ?? (EMPTY_LIST as logic.List<T>)).foldr(f, initial)
    );
  }

  map<R>(f: MapFn<T, R>): logic.List<R> {
    if (this.isEmpty()) return EMPTY_LIST as logic.List<R>;

    return makeList(f(getDefined(this.first)), this.rest?.map(f));
  }

  filter(filterFn: (v: T) => boolean): logic.List<T> {
    if (this.isEmpty()) return EMPTY_LIST as logic.List<T>;

    const first = getDefined(this.first);
    if (filterFn(first)) {
      return makeList(first, this.rest?.filter(filterFn));
    }
    return this.rest?.filter(filterFn) ?? (EMPTY_LIST as logic.List<T>);
  }

  extend(val: T): logic.List<T> {
    return makeList(val, this as logic.List<T>);
  }

  walk<R>(fn: (v: T) => R | undefined): R | undefined {
    let l: logic.List<T> | undefined = this;
    while (l != null && !l.isEmpty()) {
      const last = fn(getDefined(l.first));
      if (last != null) {
        return last;
      }
      l = l.rest;
    }
    return undefined;
  }

  find(
    variable: logic.LogicVar | logic.Val | undefined
  ): logic.Val | logic.LogicVar | undefined {
    if (isLvar(variable)) {
      const result = this.walk((binding: T) =>
        isBinding(binding) && binding.variable === variable
          ? binding.val
          : undefined
      );
      if (result != null) {
        return result;
      }
    }
    return variable;
  }

  flatten(): logic.List<logic.FlattenList<T>> {
    if (this.isEmpty()) return this as logic.List<logic.FlattenList<T>>;
    return makeList<logic.List<logic.FlattenList<T>>>(
      (isList(this.first)
        ? this.first.flatten()
        : this.first) as unknown as logic.List<logic.FlattenList<T>>,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (this.rest ?? (EMPTY_LIST as logic.List<T>)).flatten() as any
    ) as unknown as logic.List<logic.FlattenList<T>>;
  }

  toString(root = true): string {
    if (this.isEmpty()) return '[]';
    return `${root ? '[\n' : ''}${indentString(
      this.first?.toString() ?? 'undefined',
      4
    )}${
      this.rest?.isEmpty()
        ? `${root ? '\n]' : ''}`
        : `,\n${getDefined(this.rest).toString(false)}${root ? '\n]' : ''}`
    }`;
  }
}

export const EMPTY_LIST = new List<unknown>(undefined, undefined);

export const makeList = <T>(
  a: T,
  b: logic.List<T> = EMPTY_LIST as logic.List<T>
): logic.List<T> => new List<T>(a, b);
