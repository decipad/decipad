/* eslint-disable camelcase */

import { Val } from './Binding';
import { inf, minusInf } from './consts';
import { isLvar, LogicVar } from './LogicVar';
import { Package } from './Package';
import { hasType } from './utils';

export const isDomain = (d: unknown): d is Domain => hasType(d, 'domain');

export class Domain {
  readonly type = 'domain';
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
    return makeDomain(this.min + d2.min, this.max + d2.max);
  }

  sub(d2: Domain) {
    return makeDomain(this.min - d2.max, this.max - d2.min);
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
    return makeDomain(min, max);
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
        return makeDomain(Math.min(this.min / d2.max, this.max / d2.max), inf);
      } else if (d2.max === 0) {
        min = minusInf;
        return makeDomain(
          minusInf,
          Math.max(this.min / d2.min, this.max / d2.max)
        );
      }
    }
    if (!(Number.isFinite(d2.min) && Number.isFinite(d2.max))) {
      // infinity is involved...
      if (d2.min === minusInf && d2.max === inf) {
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
    return makeDomain(min, max);
  }
}

export function makeDomain(min: number, max: number) {
  return new Domain(min, max);
}

export function intersection(d1: Domain, d2: Domain) {
  const min = d1.min < d2.min ? d2.min : d1.min;
  const max = d1.max > d2.max ? d2.max : d1.max;
  if (max < min) return false;
  return makeDomain(min, max);
}

export const REAL_DOMAIN = makeDomain(minusInf, inf);

export function getDomain(
  pack: Package,
  x: LogicVar | Val | undefined
): Domain {
  if (x == null) {
    return REAL_DOMAIN;
  }
  if (isDomain(x)) {
    return x;
  }
  if (isLvar(x)) {
    const d = pack.lookup_domain_binding(x);
    if (!d) return REAL_DOMAIN;
    if (isDomain(d.val)) {
      return d.val;
    }
    return makeDomain(d.val, d.val);
  } else {
    return makeDomain(x, x);
  }
}
