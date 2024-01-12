/* eslint-disable no-use-before-define */
import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import type { constraints as constraintTypes } from '@decipad/language-types';
import type { Domain } from './Domain';
import { EMPTY_LIST, List } from './List';
import { Binding, isBinding, makeBinding } from './Binding';
import { isLvar } from './LogicVar';
import { Constraint } from './Constraint';
import { Frame } from './Frame';
import { equals } from './Infinity';

export class Package implements constraintTypes.Package {
  readonly type = 'package';
  readonly frame: constraintTypes.Frame;
  readonly store: constraintTypes.List<constraintTypes.Constraint>;
  readonly domains: constraintTypes.List<
    constraintTypes.Domain | constraintTypes.Binding
  >;

  constructor(
    f: constraintTypes.Frame = EMPTY_LIST as Frame,
    cs: constraintTypes.List<constraintTypes.Constraint> = EMPTY_LIST as constraintTypes.List<constraintTypes.Constraint>,
    d: constraintTypes.List<
      constraintTypes.Domain | constraintTypes.Binding
    > = EMPTY_LIST as constraintTypes.List<
      constraintTypes.Domain | constraintTypes.Binding
    >
  ) {
    this.frame = f;
    this.store = cs;
    this.domains = d;
  }

  lookupBindingHelper<T>(
    list: constraintTypes.List<T>,
    variable: constraintTypes.LogicVar
  ): Binding | false {
    if (list.isEmpty()) {
      return false;
    }
    const { first } = list;
    if (isBinding(first) && first.variable === variable) {
      return first;
    }
    return this.lookupBindingHelper(getDefined(list.rest), variable);
  }

  lookupBinding(variable: constraintTypes.LogicVar) {
    return this.lookupBindingHelper(this.frame, variable);
  }

  lookupDomainBinding(variable: constraintTypes.LogicVar): Binding | false {
    return this.lookupBindingHelper(this.domains, variable);
  }

  isEmpty() {
    return this.frame.isEmpty();
  }

  setFrame(f: Frame): constraintTypes.Package {
    return makePackage(f, this.store, this.domains);
  }

  extendBinding(
    variable: constraintTypes.LogicVar,
    val: constraintTypes.Val
  ): constraintTypes.Package {
    return makePackage(
      this.frame.extend(makeBinding(variable, val)),
      this.store,
      this.domains
    );
  }

  extendDomain(
    v: constraintTypes.LogicVar | constraintTypes.Val,
    d: Domain
  ): constraintTypes.Package {
    if (equals(d.min, d.max)) {
      if (isLvar(v)) return this.extendBinding(v, d.min);
      return this;
    }
    return new Package(
      this.frame,
      this.store,
      this.domains.extend(makeBinding(v as constraintTypes.LogicVar, d))
    );
  }

  extendConstraint(c: Constraint): Package {
    return makePackage(this.frame, this.store.extend(c), this.domains);
  }

  extend(binding: Binding) {
    return makePackage(this.frame.extend(binding), this.store, this.domains);
  }

  // finds out what value a variable is associated with, e.g.
  // walk(x, |x=2|) ==> 2
  // walk(x, |x=y|) ==> y
  // walk(x, |x=y;y=w;w=2|) ==> 2
  // walk(x, |w=y|) ==> x
  find(
    variable: constraintTypes.LogicVar | constraintTypes.Val
  ): constraintTypes.LogicVar | constraintTypes.Val | undefined {
    return this.frame.find(variable);
  }

  getValue(
    variable: constraintTypes.LogicVar
  ): constraintTypes.Val | undefined {
    const result = this.lookupBinding(variable);
    if (result) {
      return result.val;
    }
    const inDomain = this.lookupDomainBinding(variable);
    return inDomain ? inDomain.val : undefined;
  }
}

export const EMPTY_PACKAGE = new Package();

export const makePackage = (
  f: Frame,
  cs: List<Constraint>,
  ds: List<Domain | Binding>
) => {
  return new Package(f, cs, ds);
};
