/* eslint-disable camelcase */
import { Domain } from './Domain';
import { EMPTY_LIST, List } from './List';
import { has_type } from './utils';
import { logic } from './Logic';
import { make_binding } from './Binding';
import { is_lvar } from './LogicVar';
import { Constraint } from './Constraint';
import { Frame } from './Frame';

export const is_package = <T>(v: unknown): v is List<T> =>
  has_type(v, 'package');

export class Package {
  readonly type = 'package';
  frame: Frame;
  store: Store;
  domains: List<Domain>;

  constructor(f: Frame, cs: List, d: List<Domain>) {
    this.frame = f;
    this.store = cs;
    this.domains = d;
  }

  lookup_binding_helper(frame: List, variable) {
    if (frame === EMPTY_LIST) return false;
    else if (frame.first.variable === variable) return frame.first;
    else return this.lookup_binding_helper(frame.rest, variable);
  }

  lookup_binding(variable) {
    return this.lookup_binding_helper(this.frame, variable);
  }

  lookup_domain_binding(variable) {
    return this.lookup_binding_helper(this.domains, variable);
  }

  is_empty(arguments) {
    return this.frame.is_empty(arguments);
  }

  set_frame(f: List<T>) {
    return make_package(f, this.store, this.domains);
  }

  extend_binding(variable, val) {
    return make_package(
      this.frame.extend(make_binding(variable, val), this.store, this.domains),
      this.store,
      this.domains
    );
  }

  extend_domain(v, d: Domain): Package {
    if (d.min === d.max) {
      if (is_lvar(v)) return this.extend_binding(v, d.min);
      else return this;
    }
    return new Package(
      this.frame,
      this.store,
      this.domains.extend(make_binding(v, d))
    );
  }

  extend_constraint(c: Constraint): Package {
    return make_package(this.frame, this.store.extend(c), this.domains);
  }

  extend(arguments) {
    return make_package(this.frame.extend(arguments), this.store, this.domains);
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
  walk(variable) {
    return this.frame.walk(variable);
  }

  get_value(variable) {
    const pack = this;
    if (!logic.is_lvar(variable)) return variable;
    const result = pack.lookup_binding(variable).val;
    if (typeof result === 'undefined')
      return pack.lookup_domain_binding(variable).val;
    else return result;
  }
}

export const EMPTY_PACKAGE = new Package(EMPTY_LIST, EMPTY_LIST, EMPTY_LIST);

export const make_package = (f: Frame, cs, ds: List<Domain>) => {
  return new Package(f, cs, ds);
};
