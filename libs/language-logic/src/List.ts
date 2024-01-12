/* eslint-disable no-use-before-define */
/* eslint-disable @typescript-eslint/no-this-alias */
import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import {
  constraints as constraintTypes,
  constraints,
} from '@decipad/language-types';
import { isBinding } from './Binding';
import { isLvar } from './LogicVar';
import { hasType } from './utils';

type IteratorFn<T> = (a: T) => unknown;
type MapFn<T, R> = (a: T) => R;
type ReducerFn<T> = (initial: T, other: T) => T;

const isList = <T>(o: unknown): o is constraints.List<T> => hasType(o, 'list');

export class List<T> implements constraintTypes.List<T | undefined> {
  readonly type = 'list';
  first: T | undefined;
  rest: constraints.List<T> | undefined;

  constructor(a: T | undefined, b: constraints.List<T> | undefined) {
    this.first = a;
    this.rest = b;
  }
  isEmpty() {
    return this.first == null;
  }

  append(s2: constraints.List<T>): constraints.List<T> {
    const s1 = this;
    if (s1.isEmpty()) return s2;
    if (s2.isEmpty()) return s1;
    return makeList(getDefined(s1.first), getDefined(s1.rest).append(s2));
  }

  interleave(s2: constraints.List<T>): constraints.List<T> {
    if (this.isEmpty()) return s2;
    return makeList(
      getDefined(this.first),
      s2.interleave(this.rest ?? (EMPTY_LIST as constraints.List<T>))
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
      (this.rest ?? (EMPTY_LIST as constraints.List<T>)).foldr(f, initial)
    );
  }

  map<R>(f: MapFn<T, R>): constraints.List<R> {
    if (this.isEmpty()) return EMPTY_LIST as constraints.List<R>;

    return makeList(f(getDefined(this.first)), this.rest?.map(f));
  }

  extend(val: T): constraintTypes.List<T> {
    return makeList(val, this as constraintTypes.List<T>);
  }

  walk<R>(fn: (v: T) => R | undefined): R | undefined {
    let l: constraintTypes.List<T> | undefined = this;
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
    variable: constraintTypes.LogicVar | constraintTypes.Val | undefined
  ): constraintTypes.Val | constraintTypes.LogicVar | undefined {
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

  flatten(): constraintTypes.List<constraintTypes.FlattenList<T>> {
    if (this.isEmpty())
      return this as constraintTypes.List<constraintTypes.FlattenList<T>>;
    return makeList<constraintTypes.List<constraintTypes.FlattenList<T>>>(
      (isList(this.first)
        ? this.first.flatten()
        : this.first) as unknown as constraintTypes.List<
        constraintTypes.FlattenList<T>
      >,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (this.rest ?? (EMPTY_LIST as constraints.List<T>)).flatten() as any
    ) as unknown as constraintTypes.List<constraintTypes.FlattenList<T>>;
  }

  toString(): string {
    if (this.isEmpty()) return '';
    return `${this.first}${
      this.rest?.isEmpty() ? '' : `,${getDefined(this.rest).toString()}`
    }`;
  }
}

export const EMPTY_LIST = new List<unknown>(undefined, undefined);

export const makeList = <T>(
  a: T,
  b: constraintTypes.List<T> = EMPTY_LIST as constraintTypes.List<T>
): constraintTypes.List<T> => new List<T>(a, b);
