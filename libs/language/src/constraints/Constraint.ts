/* eslint-disable camelcase */
import { List } from './List';
import { Package } from './Package';

export type ConstraintFn = (args: unknown) => unknown;

export type ConstraintStore = List<Constraint>;

export class Constraint {
  fn: ConstraintFn;
  args: unknown[];
  name: string;

  constructor(fn: ConstraintFn, args, name: string) {
    this.fn = fn;
    this.args = args || [];
    this.name = name || '';
  }

  toString() {
    return `[${this.name} ${this.args}]`;
  }

  // calls constraint
  // c->proc takes a package and returns a modified package or false
  proc(p: Package) {
    const f = this.fn.apply(null, this.args);
    return f(p);
  }
}

export const make_constraint = (
  fn: ConstraintFn,
  args: unknown[],
  name: string
) => {
  return new Constraint(fn, args, name);
};

export const run_constraints = (store: ConstraintStore, p0) => {
  let p = p0;
  let cs = store;
  while (!cs.is_empty()) {
    const c = cs.first;
    p = c.proc(p);
    if (p === false) return false;
    cs = cs.rest;
  }
  return p;
};
