import type { Domain } from './Domain';
import { Binding } from './Binding';
import { LogicVar } from './LogicVar';
import { Constraint } from './Constraint';
import { Frame } from './Frame';
import { Val } from './types';
import { List } from './List';

export interface Package {
  readonly type: 'package';
  readonly frame: Frame;
  readonly store: List<Constraint>;

  lookupBinding(variable: LogicVar): Binding | false;
  lookupDomainBinding(variable: LogicVar): Binding | false;
  isEmpty(): boolean;
  setFrame(f: Frame): Package;
  extendBinding(variable: LogicVar, val: Val): Package;
  removeBinding(variable: LogicVar): Package;
  extendDomain(v: LogicVar | Val, d: Domain): Package;
  extendConstraint(c: Constraint): Package;
  extend(binding: Binding): Package;

  // finds out what value a variable is associated with, e.g.
  // walk(x, |x=2|) ==> 2
  // walk(x, |x=y|) ==> y
  // walk(x, |x=y;y=w;w=2|) ==> 2
  // walk(x, |w=y|) ==> x
  find(variable: LogicVar | Val): LogicVar | Val | undefined;
  getValue(variable: LogicVar): Val | undefined;
}

export const isPackage = (thing: unknown): thing is Package =>
  typeof thing === 'object' &&
  thing != null &&
  (thing as Package).type === 'package';
