import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import type { Package } from './LogicPackage';
import { vToString } from './utils';

export type ConstraintStore = logic.List<logic.Constraint>;

export class Constraint implements logic.Constraint {
  fn: logic.ConstraintFn;
  args: Array<logic.LogicVar | logic.Val>;
  name: string;

  constructor(
    fn: logic.ConstraintFn,
    args: Array<logic.LogicVar | logic.Val> = [],
    name = ''
  ) {
    this.fn = fn;
    this.args = args;
    this.name = name;
  }

  // calls constraint
  // c->proc takes a package and returns a modified package or false
  proc(p: Package): logic.Package | false {
    // console.log('before proc', this.fn);
    const ret = this.fn(...this.args)(p);
    // console.log('after proc', this.fn);
    return ret;
  }

  toString() {
    return `${this.name} (${this.args.map(vToString).join(', ')})`;
  }
}

export const makeConstraint = (
  fn: logic.ConstraintFn,
  args: Array<logic.LogicVar | logic.Val>,
  name: string
): logic.Constraint => {
  return new Constraint(fn, args, name);
};

export const runConstraints = (
  store: ConstraintStore,
  p0: logic.Package
): logic.Package | false => {
  let p: logic.Package | false = p0;
  let cs = store;
  while (!cs.isEmpty()) {
    const c = getDefined(cs.first);
    p = c.proc(p);
    if (p === false) return false;
    cs = getDefined(cs.rest);
  }
  return p;
};
