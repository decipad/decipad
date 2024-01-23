/* eslint-disable no-use-before-define */
import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import type { logic } from '@decipad/language-types';
import type { Domain } from './Domain';
import { EMPTY_LIST } from './List';
import { Binding, isBinding, makeBinding } from './Binding';
import { isLvar } from './LogicVar';
import { Constraint } from './Constraint';
import { Frame } from './Frame';
import { equals } from './Infinity';
import { vToString } from './utils';

export class Package implements logic.Package {
  readonly type = 'package';
  readonly frame: logic.Frame;
  readonly store: logic.List<logic.Constraint>;
  readonly domains: logic.List<logic.Domain | logic.Binding>;

  constructor(
    f: logic.Frame = EMPTY_LIST as Frame,
    cs: logic.List<logic.Constraint> = EMPTY_LIST as logic.List<logic.Constraint>,
    d: logic.List<logic.Domain | logic.Binding> = EMPTY_LIST as logic.List<
      logic.Domain | logic.Binding
    >
  ) {
    this.frame = f;
    this.store = cs;
    this.domains = d;

    console.log('NEW PACKAGE', this.toString());
  }

  lookupBindingHelper<T>(
    list: logic.List<T>,
    variable: logic.LogicVar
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

  lookupBinding(variable: logic.LogicVar) {
    return this.lookupBindingHelper(this.frame, variable);
  }

  lookupDomainBinding(variable: logic.LogicVar): Binding | false {
    return this.lookupBindingHelper(this.domains, variable);
  }

  isEmpty() {
    return this.frame.isEmpty();
  }

  setFrame(f: Frame): logic.Package {
    return makePackage(f, this.store, this.domains);
  }

  extendBinding(variable: logic.LogicVar, _val: logic.Val): logic.Package {
    let val: logic.Val | undefined = _val;
    if (isLvar(val)) {
      val = this.getValue(val);
    }
    console.log('EXTEND BINDING', vToString(variable), vToString(val));
    const p2 = makePackage(
      this.frame.extend(makeBinding(variable, val)),
      this.store,
      this.domains
    );

    return p2;
  }

  removeBinding(variable: logic.LogicVar): logic.Package {
    return makePackage(
      this.frame.filter((b) => b.variable === variable),
      this.store,
      this.domains
    );
  }

  extendDomain(v: logic.LogicVar | logic.Val, d: Domain): logic.Package {
    if (equals(d.min, d.max)) {
      if (isLvar(v)) {
        return this.extendBinding(v, d.min);
      }
      return this;
    }
    return new Package(
      this.frame,
      this.store,
      this.domains.extend(makeBinding(v as logic.LogicVar, d))
    );
  }

  extendConstraint(c: Constraint): logic.Package {
    return makePackage(this.frame, this.store.extend(c), this.domains);
  }

  extend(_binding: Binding) {
    let binding = _binding;
    let { val } = binding;
    if (isLvar(val)) {
      val = this.getValue(val);
      // eslint-disable-next-line no-param-reassign
      binding = new Binding(binding.variable, val);
    }
    return makePackage(this.frame.extend(binding), this.store, this.domains);
  }

  // finds out what value a variable is associated with, e.g.
  // walk(x, |x=2|) ==> 2
  // walk(x, |x=y|) ==> y
  // walk(x, |x=y;y=w;w=2|) ==> 2
  // walk(x, |w=y|) ==> x
  find(
    variable: logic.LogicVar | logic.Val
  ): logic.LogicVar | logic.Val | undefined {
    return this.frame.find(variable);
  }

  getValue(variable: logic.LogicVar): logic.Val | undefined {
    console.log('getValue', vToString(variable));
    const result = this.lookupBinding(variable);
    console.log('result', result);
    if (result) {
      return result.val;
    }
    const inDomain = this.lookupDomainBinding(variable);
    console.log('inDomain', inDomain);
    return inDomain ? inDomain.val : undefined;
  }

  toString() {
    return `Package\n  frame: ${this.frame.toString(
      true
    )}\n  store: ${this.store.toString(
      true
    )}\n  domains: ${this.domains.toString(true)}`;
  }
}

export const EMPTY_PACKAGE = new Package();

export const makePackage = (
  f: logic.Frame,
  cs: logic.List<logic.Constraint>,
  ds: logic.List<logic.Domain | logic.Binding>
): logic.Package => {
  return new Package(f, cs, ds);
};
