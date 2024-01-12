/* eslint-disable no-use-before-define */
/* eslint-disable camelcase */
import DeciNumber, { ZERO } from '@decipad/number';
// eslint-disable-next-line no-restricted-imports
import { constraints } from '@decipad/language-types';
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

export const isDomain = (d: unknown): d is Domain => d instanceof Domain;

export function makeDomain(
  min: constraints.LogicNumber,
  max: constraints.LogicNumber
): constraints.Domain {
  return new Domain(min, max);
}
export class Domain implements constraints.Domain {
  readonly type = 'domain';
  readonly min: constraints.LogicNumber;
  readonly max: constraints.LogicNumber;

  constructor(min: constraints.LogicNumber, max: constraints.LogicNumber) {
    this.min = min;
    this.max = max;
  }

  isMember(v: DeciNumber) {
    return greaterThanOrEqualTo(v, this.min) && lessThanOrEqualTo(v, this.max);
  }

  add(d2: constraints.Domain): constraints.Domain {
    return makeDomain(add(this.min, d2.min), add(this.max, d2.max));
  }

  sub(d2: constraints.Domain) {
    return makeDomain(sub(this.min, d2.max), sub(this.max, d2.min));
  }

  mul(d2: constraints.Domain) {
    const obj: Array<constraints.LogicNumber> = [
      mul(this.min, d2.min),
      mul(this.min, d2.max),
      mul(this.max, d2.min),
      mul(this.max, d2.max),
    ];
    const min = minNumber(...obj);
    const max = maxNumber(...obj);
    return makeDomain(min, max);
  }

  div(d2: constraints.Domain): constraints.Domain {
    let min: constraints.LogicNumber;
    let max: constraints.LogicNumber;
    if (lessThanOrEqualTo(d2.min, ZERO) && greaterThanOrEqualTo(d2.max, ZERO)) {
      // zero is involved.
      if (equals(d2.min, ZERO) && equals(d2.max, ZERO)) {
        return false as unknown as constraints.Domain; // TODO: fix this
      }
      if (equals(d2.min, ZERO)) {
        max = constraints.inf;
        return makeDomain(
          minNumber(div(this.min, d2.max), div(this.max, d2.max)),
          constraints.inf
        );
      }
      if (equals(d2.max, ZERO)) {
        min = constraints.minusInf;
        return makeDomain(
          constraints.minusInf,
          maxNumber(div(this.min, d2.min), div(this.max, d2.max))
        );
      }
    }
    if (d2.min === constraints.minusInf && d2.max === constraints.inf) {
      return REAL_DOMAIN;
    }
    const obj: Array<constraints.LogicNumber> = [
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

export function intersection(d1: Domain, d2: Domain) {
  const min = lessThan(d1.min, d2.min) && !isInfinity(d2.min) ? d2.min : d1.min;
  const max =
    greaterThan(d1.max, d2.max) && !isInfinity(d2.max) ? d2.max : d1.max;
  if (lessThan(max, min)) return false;
  return makeDomain(min, max);
}

export const REAL_DOMAIN = makeDomain(constraints.minusInf, constraints.inf);

export function getDomain(
  pack: constraints.Package,
  x: constraints.LogicVar | constraints.Val | undefined
): Domain {
  if (x == null) {
    return REAL_DOMAIN;
  }
  if (isDomain(x)) {
    return x;
  }
  if (isLvar(x)) {
    const d = pack.lookupDomainBinding(x);
    if (!d) return REAL_DOMAIN;
    if (isDomain(d.val)) {
      return d.val;
    }
    return makeDomain(getDefined(d.val), getDefined(d.val));
  }
  return makeDomain(x, x);
}
