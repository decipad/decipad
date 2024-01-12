import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { constraints as constraintTypes } from '@decipad/language-types';
import type { Package } from './Package';

export type ConstraintStore = constraintTypes.List<constraintTypes.Constraint>;

export class Constraint implements constraintTypes.Constraint {
  fn: constraintTypes.ConstraintFn;
  args: Array<constraintTypes.LogicVar | constraintTypes.Val>;
  name: string;

  constructor(
    fn: constraintTypes.ConstraintFn,
    args: Array<constraintTypes.LogicVar | constraintTypes.Val> = [],
    name = ''
  ) {
    this.fn = fn;
    this.args = args;
    this.name = name;
  }

  // calls constraint
  // c->proc takes a package and returns a modified package or false
  proc(p: Package): constraintTypes.Package | false {
    return this.fn(...this.args)(p);
  }
}

export const makeConstraint = (
  fn: constraintTypes.ConstraintFn,
  args: Array<constraintTypes.LogicVar | constraintTypes.Val>,
  name: string
): constraintTypes.Constraint => {
  return new Constraint(fn, args, name);
};

export const runConstraints = (
  store: ConstraintStore,
  p0: constraintTypes.Package
) => {
  let p: constraintTypes.Package | false = p0;
  let cs = store;
  while (!cs.isEmpty()) {
    const c = getDefined(cs.first);
    p = c.proc(p);
    if (p === false) return false;
    cs = getDefined(cs.rest);
  }
  return p;
};
