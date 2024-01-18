import type { Val } from './types';
import type { List } from './List';
import type { LogicVar } from './LogicVar';
import type { Package } from './LogicPackage';

export type ConstraintFn = (
  ...args: Array<LogicVar | Val>
) => (p: Package) => Package | false;

export type ConstraintStore = List<Constraint>;

export interface Constraint {
  readonly fn: ConstraintFn;
  readonly args: Array<LogicVar | Val>;
  readonly name: string;

  // calls constraint
  // c->proc takes a package and returns a modified package or false
  proc(p: Package): Package | false;
}
