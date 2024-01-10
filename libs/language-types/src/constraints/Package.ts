import type { Domain } from './Domain';
import { Binding } from './Binding';
import { LogicVar } from './LogicVar';
import { Constraint } from './Constraint';
import { Frame } from './Frame';
import { Val } from './types';

export interface Package {
  readonly type: 'package';
  readonly frame: Frame;

  lookupBinding(variable: LogicVar): Binding | false;
  lookupDomainBinding(varible: LogicVar): Binding | false;
  isEmpty(): boolean;
  setFrame(f: Frame): Package;
  extendBinding(variable: LogicVar, val: Val): Package;
  extendDomain(v: LogicVar | Val, d: Domain): Package;
  extendConstraint(c: Constraint): Package;
  extend(binding: Binding): Package;

  // finds out what value a variable is associated with, e.g.
  // walk(x, |x=2|) ==> 2
  // walk(x, |x=y|) ==> y
  // walk(x, |x=y;y=w;w=2|) ==> 2
  // walk(x, |w=y|) ==> x
  find(variable: LogicVar | Val): LogicVar | Val;
  getValue(variable: LogicVar): Val | undefined;
}
