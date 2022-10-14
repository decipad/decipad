/* eslint-disable camelcase */
import { Domain } from './Domain';
import { EMPTY_LIST, List } from './List';
import { has_type } from './utils';
import { Binding, is_binding, make_binding, Val } from './Binding';
import { is_lvar, LogicVar } from './LogicVar';
import { Constraint } from './Constraint';
import { Frame } from './Frame';
import { getDefined } from '../utils';
import { ToStringable } from './types';

export const is_package = <T extends ToStringable>(v: unknown): v is List<T> =>
  has_type(v, 'package');

export class Package {
  readonly type = 'package';
  readonly frame: Frame;
  readonly store: List<Constraint>;
  readonly domains: List<Domain | Binding>;

  constructor(f: Frame, cs: List<Constraint>, d: List<Domain | Binding>) {
    this.frame = f;
    this.store = cs;
    this.domains = d;
  }

  lookup_binding_helper<T extends ToStringable>(
    list: List<T>,
    variable: LogicVar
  ): Binding | false {
    if (list === EMPTY_LIST || list.is_empty()) {
      return false;
    } else if (is_binding(list.first) && list.first.variable === variable) {
      return list.first;
    } else {
      return this.lookup_binding_helper(getDefined(list.rest), variable);
    }
  }

  lookup_binding(variable: LogicVar) {
    return this.lookup_binding_helper(this.frame, variable);
  }

  lookup_domain_binding(variable: LogicVar): Binding | false {
    return this.lookup_binding_helper(this.domains, variable);
  }

  is_empty() {
    return this.frame.is_empty();
  }

  set_frame(f: Frame) {
    return make_package(f, this.store, this.domains);
  }

  extend_binding(variable: LogicVar, val: Val) {
    return make_package(
      this.frame.extend(make_binding(variable, val)),
      this.store,
      this.domains
    );
  }

  extend_domain(v: LogicVar | Val, d: Domain): Package {
    if (d.min === d.max) {
      if (is_lvar(v)) return this.extend_binding(v, d.min);
      else return this;
    }
    return new Package(
      this.frame,
      this.store,
      this.domains.extend(make_binding(v as LogicVar, d))
    );
  }

  extend_constraint(c: Constraint): Package {
    return make_package(this.frame, this.store.extend(c), this.domains);
  }

  extend(binding: Binding) {
    return make_package(this.frame.extend(binding), this.store, this.domains);
  }

  toString() {
    return `{${
      this.frame.is_empty()
        ? ''
        : this.frame.toString() + (this.store.is_empty() ? '' : ', ')
    }${this.store.is_empty() ? '' : `${this.store}, `}${
      this.domains.is_empty() ? '' : this.domains
    }}`;
  }

  write() {
    console.log(this.toString());
  }

  // finds out what value a variable is associated with, e.g.
  // walk(x, |x=2|) ==> 2
  // walk(x, |x=y|) ==> y
  // walk(x, |x=y;y=w;w=2|) ==> 2
  // walk(x, |w=y|) ==> x
  find(variable: LogicVar | Val): LogicVar | Val {
    return this.frame.find(variable) as LogicVar | Val;
  }

  get_value(variable: LogicVar): Val | undefined {
    const result = this.lookup_binding(variable);
    if (result) {
      return result.val;
    } else {
      const inDomain = this.lookup_domain_binding(variable);
      return inDomain ? inDomain.val : undefined;
    }
  }
}

export const EMPTY_PACKAGE = new Package(
  EMPTY_LIST as Frame,
  EMPTY_LIST,
  EMPTY_LIST
);

export const make_package = (
  f: Frame,
  cs: List<Constraint>,
  ds: List<Domain | Binding>
) => {
  return new Package(f, cs, ds);
};
