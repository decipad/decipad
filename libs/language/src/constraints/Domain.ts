/* eslint-disable camelcase */

import { Val } from './Binding';
import { inf, minus_inf } from './consts';
import { is_lvar, LogicVar } from './LogicVar';
import { Package } from './Package';
import { has_type } from './utils';

export const is_domain = (d: unknown): d is Domain => has_type(d, 'domain');

export class Domain {
  type = 'domain';
  readonly min: number | string;
  readonly max: number | string;

  constructor(min: number | string, max: number | string) {
    this.min = min;
    this.max = max;
  }

  getMinNumber(): number {
    if (typeof this.min !== 'number') {
      throw new Error('not a number');
    }
    return this.min;
  }

  getMaxNumber(): number {
    if (typeof this.max !== 'number') {
      throw new Error('not a number');
    }
    return this.max;
  }

  toString() {
    const str = `[${this.min}, ${this.max}]`;
    return str;
  }

  is_member(v: number) {
    return v >= this.min && v <= this.max;
  }

  add(d2: Domain) {
    return make_domain(
      this.getMinNumber() + d2.getMinNumber(),
      this.getMaxNumber() + d2.getMaxNumber()
    );
  }

  sub(d2: Domain) {
    return make_domain(
      this.getMinNumber() - d2.getMaxNumber(),
      this.getMaxNumber() - d2.getMinNumber()
    );
  }

  mul(d2: Domain) {
    const obj = [
      this.getMinNumber() * d2.getMinNumber(),
      this.getMinNumber() * d2.getMaxNumber(),
      this.getMaxNumber() * d2.getMinNumber(),
      this.getMaxNumber() * d2.getMaxNumber(),
    ];
    const min = Math.min.apply(null, obj);
    const max = Math.max.apply(null, obj);
    return make_domain(min, max);
  }

  div(d2: Domain) {
    let min: number;
    let max: number;
    if (d2.min <= 0 && d2.max >= 0) {
      // zero is involved.
      if (d2.min === 0 && d2.max === 0) {
        return false;
      } else if (d2.min === 0) {
        max = inf;
        return make_domain(
          Math.min(
            this.getMinNumber() / d2.getMaxNumber(),
            this.getMaxNumber() / d2.getMaxNumber()
          ),
          inf
        );
      } else if (d2.max === 0) {
        min = minus_inf;
        return make_domain(
          minus_inf,
          Math.max(
            this.getMinNumber() / d2.getMinNumber(),
            this.getMaxNumber() / d2.getMaxNumber()
          )
        );
      }
    }
    if (!(Number.isFinite(d2.min) && Number.isFinite(d2.max))) {
      // infinity is involved...
      if (d2.min === minus_inf && d2.max === inf) {
        return REAL_DOMAIN;
      }
    }
    const obj = [
      this.getMinNumber() / d2.getMinNumber(),
      this.getMinNumber() / d2.getMaxNumber(),
      this.getMaxNumber() / d2.getMinNumber(),
      this.getMaxNumber() / d2.getMaxNumber(),
    ];
    min = Math.min.apply(null, obj);
    max = Math.max.apply(null, obj);
    // write('obj',obj,d1,d2)
    return make_domain(min, max);
  }
}

export function make_domain(min: number | string, max: number | string) {
  return new Domain(min, max);
}

export function intersection(d1: Domain, d2: Domain) {
  const min = d1.min < d2.min ? d2.min : d1.min;
  const max = d1.max > d2.max ? d2.max : d1.max;
  if (max < min) return false;
  return make_domain(min, max);
}

export const REAL_DOMAIN = make_domain(minus_inf, inf);

export function get_domain(
  pack: Package,
  x: LogicVar | Val | undefined
): Domain {
  if (x == null) {
    return REAL_DOMAIN;
  }
  if (is_lvar(x)) {
    const d = pack.lookup_domain_binding(x);
    if (!d) return REAL_DOMAIN;
    if (is_domain(d.val)) {
      return d.val;
    }
    return make_domain(d.val, d.val);
  } else {
    if (is_domain(x)) {
      return x;
    }
    return make_domain(x, x);
  }
}
