/* eslint-disable camelcase */

import { Val } from './Binding';
import { inf, minus_inf } from './consts';
import { is_lvar, LogicVar } from './LogicVar';
import { Package } from './Package';

/*
	domains (for clp)
*/

export const REAL_DOMAIN = make_domain(minus_inf, inf);

export class Domain {
  readonly min: number;
  readonly max: number;

  constructor(min: number, max: number) {
    this.min = min;
    this.max = max;
  }

  toString() {
    const str = `[${this.min}, ${this.max}]`;
    return str;
  }

  is_member(v: number) {
    return v >= this.min && v <= this.max;
  }

  add(d2: Domain) {
    return make_domain(this.min + d2.min, this.max + d2.max);
  }

  sub(d2: Domain) {
    return make_domain(this.min - d2.max, this.max - d2.min);
  }

  mul(d2: Domain) {
    const obj = [
      this.min * d2.min,
      this.min * d2.max,
      this.max * d2.min,
      this.max * d2.max,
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
        return make_domain(Math.min(this.min / d2.max, this.max / d2.max), inf);
      } else if (d2.max === 0) {
        min = minus_inf;
        return make_domain(
          minus_inf,
          Math.max(this.min / d2.min, this.max / d2.max)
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
      this.min / d2.min,
      this.min / d2.max,
      this.max / d2.min,
      this.max / d2.max,
    ];
    min = Math.min.apply(null, obj);
    max = Math.max.apply(null, obj);
    // write('obj',obj,d1,d2)
    return make_domain(min, max);
  }
}

export function make_domain(min: number, max: number) {
  return new Domain(min, max);
}

export function intersection(d1: Domain, d2: Domain) {
  const min = d1.min < d2.min ? d2.min : d1.min;
  const max = d1.max > d2.max ? d2.max : d1.max;
  if (max < min) return false;
  return make_domain(min, max);
}

export function get_domain(pack: Package, x: LogicVar | Val) {
  if (is_lvar(x)) {
    const d = pack.lookup_domain_binding(x);
    if (!d) return REAL_DOMAIN;
    return d.val;
  } else {
    return make_domain(x, x);
  }
}
