/* eslint-disable no-use-before-define */
/* eslint-disable camelcase */
import DeciNumber, { ZERO } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { logic } from '@decipad/language-types';
import {
  greaterThanOrEqualTo,
  lessThanOrEqualTo,
  lessThan,
  greaterThan,
  add,
  sub,
  mul,
  div,
  min as minNumber,
  max as maxNumber,
  equals,
  isInfinity,
} from './Infinity';
import { isLvar } from './LogicVar';
import { getDefined } from '@decipad/utils';

export const isDomain = (d: unknown): d is logic.DomainObject =>
  d instanceof Domain;

export function makeDomain(
  min: logic.LogicNumber,
  max: logic.LogicNumber
): logic.DomainObject {
  return new Domain(min, max);
}
export class Domain implements logic.DomainObject {
  readonly type = 'domain';
  readonly min: logic.LogicNumber;
  readonly max: logic.LogicNumber;

  constructor(min: logic.LogicNumber, max: logic.LogicNumber) {
    this.min = min;
    this.max = max;
  }

  isMember(v: DeciNumber) {
    return greaterThanOrEqualTo(v, this.min) && lessThanOrEqualTo(v, this.max);
  }

  add(d2: logic.Domain): logic.Domain {
    if (d2 === false) {
      return false;
    }
    return makeDomain(add(this.min, d2.min), add(this.max, d2.max));
  }

  sub(d2: logic.Domain) {
    if (d2 === false) {
      return false;
    }
    return makeDomain(sub(this.min, d2.max), sub(this.max, d2.min));
  }

  mul(d2: logic.Domain) {
    if (d2 === false) {
      return false;
    }
    const obj: Array<logic.LogicNumber> = [
      mul(this.min, d2.min),
      mul(this.min, d2.max),
      mul(this.max, d2.min),
      mul(this.max, d2.max),
    ];
    const min = minNumber(...obj);
    const max = maxNumber(...obj);
    return makeDomain(min, max);
  }

  div(d2: logic.Domain): logic.Domain {
    if (d2 === false) {
      return false;
    }
    let min: logic.LogicNumber;
    let max: logic.LogicNumber;
    if (lessThanOrEqualTo(d2.min, ZERO) && greaterThanOrEqualTo(d2.max, ZERO)) {
      // zero is involved.
      if (equals(d2.min, ZERO) && equals(d2.max, ZERO)) {
        return false as unknown as logic.Domain; // TODO: fix this
      }
      if (equals(d2.min, ZERO)) {
        max = logic.inf;
        return makeDomain(
          minNumber(div(this.min, d2.max), div(this.max, d2.max)),
          logic.inf
        );
      }
      if (equals(d2.max, ZERO)) {
        min = logic.minusInf;
        return makeDomain(
          logic.minusInf,
          maxNumber(div(this.min, d2.min), div(this.max, d2.max))
        );
      }
    }
    if (d2.min === logic.minusInf && d2.max === logic.inf) {
      return REAL_DOMAIN;
    }
    const obj: Array<logic.LogicNumber> = [
      div(this.min, d2.min),
      div(this.min, d2.max),
      div(this.max, d2.min),
      div(this.max, d2.max),
    ];
    min = minNumber(...obj);
    max = maxNumber(...obj);
    return makeDomain(min, max);
  }

  toString() {
    return `[${String(this.min)},${String(this.max)}]`;
  }
}

export function intersection(d1: logic.Domain, d2: logic.Domain): logic.Domain {
  if (d1 === false || d2 === false) {
    return false;
  }
  const min = lessThan(d1.min, d2.min) && !isInfinity(d2.min) ? d2.min : d1.min;
  const max =
    greaterThan(d1.max, d2.max) && !isInfinity(d2.max) ? d2.max : d1.max;
  if (lessThan(max, min)) return false;
  return makeDomain(min, max);
}

export const REAL_DOMAIN = makeDomain(logic.minusInf, logic.inf);

export function getDomain(
  pack: logic.Package,
  x: logic.LogicVar | logic.Val | undefined
): logic.Domain {
  if (x == null) {
    return REAL_DOMAIN;
  }
  if (isDomain(x)) {
    return x;
  }
  if (isLvar(x)) {
    const b = pack.lookupDomainBinding(x);
    if (!b) return REAL_DOMAIN;
    if (isDomain(b.val)) {
      return b.val;
    }
    if (b.val === false) {
      return false;
    }
    return makeDomain(getDefined(b.val), getDefined(b.val));
  }
  if (x === false) return false;
  return makeDomain(x, x);
}
