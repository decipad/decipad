// eslint-disable-next-line no-restricted-imports
import Fraction, {
  FractionLike,
  isFractionLike,
  F,
  abs,
  pow,
} from '@decipad/fraction';
import {
  FiniteNumber,
  InfiniteNumber,
  UndefinedNumber,
  UndefinableOrInfiniteOrFractionLike,
  DeciNumberInputWithNumerator,
} from './types';

export type { DeciNumberInputWithNumerator };

export const isUndefined = (n: unknown): n is UndefinedNumber => {
  return n instanceof DeciNumber && n.n == null && n.d == null && n.s == null;
};

export const isFinite = (n: unknown): n is FiniteNumber => {
  return n instanceof DeciNumber && !isUndefined(n) && !isInfinite(n);
};

export const isInfinite = (n: unknown): n is InfiniteNumber =>
  n instanceof DeciNumber && !!(n as DeciNumber).infinite;

const isSameInfinite = (a: InfiniteNumber, b: InfiniteNumber): boolean => {
  return a.s === b.s;
};

const isZero = (n: DeciNumber): boolean => isFinite(n) && n.n === 0n;

const binOp = <B>(
  a: DeciNumber,
  b: DeciNumber | B,
  op: (this: Fraction, that: B) => Fraction
): DeciNumber => {
  if (isUndefined(a) || isInfinite(a)) {
    return a;
  }
  if (b instanceof DeciNumber && (isUndefined(b) || isInfinite(b))) {
    return b;
  }
  const result = op.call(a as unknown as Fraction, b as B);
  return fromNumber(result);
};

export const isDeciNumberInput = (
  n: unknown
): n is DeciNumberInputWithNumerator => {
  return (
    typeof n === 'object' &&
    n != null &&
    'n' in n &&
    (typeof n.n === 'number' ||
      typeof n.n === 'bigint' ||
      typeof n.n === 'string')
  );
};

const signal = <N extends number | bigint, D extends number | bigint | string>(
  n: N,
  d?: D
): [N, number] => {
  if (typeof n === 'number') {
    if (Number.isFinite(n)) {
      let signal = Math.sign(Number(n as number | bigint));
      const tofD = typeof d;
      if (tofD === 'number' || tofD === 'bigint') {
        signal *= Math.sign(Number(d));
      }
      return [abs(n), signal];
    } else {
      return [Math.abs(n) as N, Math.sign(n)];
    }
  }
  return [n, 1];
};

export const fromNumber = (
  n: unknown,
  d: number | bigint | string = 1
): DeciNumber => {
  if (n instanceof DeciNumber) {
    if (d == null) {
      return n;
    }
    return n.div(fromNumber(d));
  }

  if (n == null) {
    return new DeciNumber({});
  }

  const tofN = typeof n;
  if (tofN === 'number' || tofN === 'bigint') {
    const [newN, newS] = signal(n as number | bigint, d);
    return new DeciNumber({
      n: newN,
      d: 1,
      s: newS,
    }).div(
      new DeciNumber({
        n: d,
        d: 1,
        s: 1,
      })
    );
  }
  if (isFractionLike(n) || isDeciNumberInput(n)) {
    return new DeciNumber(n);
  }

  throw new Error(`Could not convert ${n} to number`);
};

export const N = fromNumber;

export class DeciNumber {
  public readonly n?: FractionLike['n'];
  public readonly d?: FractionLike['d'];
  public readonly s?: FractionLike['s'];
  public infinite?: boolean;

  constructor(f?: UndefinableOrInfiniteOrFractionLike) {
    if (f == null || (f.d == null && f.n == null && !f.infinite)) {
      return;
    }
    if (typeof f.n === 'number' && !Number.isFinite(f.n)) {
      if (Number.isNaN(f.n)) {
        return;
      }
      if (Number.isFinite(f.d)) {
        this.infinite = true;
        this.s = f.s != null ? BigInt(f.s) : 1n;
      }
      return;
    }
    if (typeof f.d === 'number' && !Number.isFinite(f.d)) {
      this.n = 0n;
      this.d = 1n;
      this.s = Math.sign(Number(f.n)) * Math.sign(Number(f.d));
      return;
    }

    if (!f.d) {
      if (f.n) {
        this.infinite = true;
        this.s = Math.sign(Number(f.n)) * Math.sign(Number(f.d));
        return;
      } else if (!f.infinite) {
        return;
      }
    }

    const fraction = isFractionLike(f) ? F(f) : undefined;
    this.n = fraction ? fraction.n : f.n;
    this.d = fraction ? fraction.d : f.d;
    this.s = fraction ? fraction.s : f.s;
    this.infinite = !!f.infinite;
  }

  public abs(): DeciNumber {
    if (isUndefined(this) || isInfinite(this)) {
      return this;
    }
    return fromNumber(Fraction.prototype.abs.call(this));
  }

  neg(): DeciNumber {
    if (isUndefined(this)) {
      return this;
    }
    if (isInfinite(this)) {
      return new DeciNumber({
        infinite: true,
        s: -this.s,
      });
    }
    return fromNumber(Fraction.prototype.neg.call(this));
  }

  add(n: DeciNumber): DeciNumber {
    return binOp(this, n, Fraction.prototype.add);
  }

  sub(n: DeciNumber): DeciNumber {
    return binOp(this, n, Fraction.prototype.sub);
  }

  mul(n: DeciNumber): DeciNumber {
    return binOp(this, n, Fraction.prototype.mul);
  }

  div(d: DeciNumber): DeciNumber {
    if (isFinite(d) && isZero(d)) {
      if (isFinite(this) && isZero(this)) {
        // 0 / 0 = undefined
        return new DeciNumber({
          n: undefined,
          d: undefined,
          s: this.s ?? 0n * d.s,
          infinite: false,
        });
      }
      // n / 0 = infinity
      return new DeciNumber({
        n: undefined,
        d: undefined,
        s: this.s ?? 0n * d.s,
        infinite: true,
      });
    }
    if (isInfinite(this) && isFinite(d)) {
      return new DeciNumber({
        n: undefined,
        d: undefined,
        s: this.s ?? 0n * d.s,
        infinite: true,
      });
    }
    if (isInfinite(d)) {
      if (isFinite(this)) {
        return ZERO;
      } else {
        return new DeciNumber({});
      }
    }
    return binOp(this, d, Fraction.prototype.div);
  }

  private fractionPow(n: Fraction): Fraction {
    return pow(this as unknown as Fraction, n);
  }

  pow(n: DeciNumber): DeciNumber {
    return binOp(this, n, DeciNumber.prototype.fractionPow);
  }

  gcd(n: DeciNumber): DeciNumber {
    return binOp(this, n, Fraction.prototype.gcd);
  }

  lcm(n: DeciNumber): DeciNumber {
    return binOp(this, n, Fraction.prototype.lcm);
  }

  mod(n: DeciNumber | number): DeciNumber {
    return binOp(this, n, Fraction.prototype.mod);
  }

  ceil(n?: number): DeciNumber {
    return binOp(this, n, Fraction.prototype.ceil);
  }

  floor(n?: number): DeciNumber {
    return binOp(this, n, Fraction.prototype.floor);
  }

  round(n?: number): DeciNumber {
    return binOp(this, n, Fraction.prototype.round);
  }

  inverse(): DeciNumber {
    return binOp(this, undefined, Fraction.prototype.inverse);
  }

  simplify(eps?: number): DeciNumber {
    return binOp(this, eps, Fraction.prototype.simplify);
  }

  compare(that: DeciNumber): number {
    const a = isFinite(this)
      ? this
      : ZERO.mul(
          typeof this.s === 'number' || typeof this.s === 'bigint'
            ? N(this.s)
            : N(1)
        );
    const b = isFinite(that)
      ? (that as Fraction)
      : (ZERO as unknown as Fraction);

    return Fraction.prototype.compare.call(a, b);
  }

  equals(that: DeciNumber): boolean {
    if (isUndefined(this) || isUndefined(that)) {
      return isUndefined(this) && isUndefined(that);
    }
    if (isInfinite(this) || isInfinite(that)) {
      return (
        (isInfinite(this) && isInfinite(that) && isSameInfinite(this, that)) ||
        false
      );
    }
    return Fraction.prototype.equals.call(this, that as unknown as Fraction);
  }

  divisible(that: DeciNumber): boolean {
    return (
      isFinite(this) &&
      isFinite(that) &&
      Fraction.prototype.divisible.call(this, that)
    );
  }

  valueOf(): number {
    if (isUndefined(this)) {
      return NaN;
    }
    if (isInfinite(this)) {
      if (this.s < 0) {
        return -Infinity;
      }
      return Infinity;
    }
    return Fraction.prototype.valueOf.call(this);
  }

  toString(decimalPlaces?: number): string {
    if (isUndefined(this)) {
      return 'undefined';
    }
    if (isInfinite(this)) {
      return `${this.s < 0 ? '-' : ''}∞`;
    }
    return Fraction.prototype.toString.call(this, decimalPlaces);
  }

  toLatex(excludeWhole?: boolean): string {
    if (isUndefined(this) || isInfinite(this)) {
      return this.toString();
    }
    return Fraction.prototype.toLatex.call(this, excludeWhole);
  }

  toFraction(excludeWhole?: boolean): string {
    if (isUndefined(this) || isInfinite(this)) {
      return this.toString();
    }
    return Fraction.prototype.toFraction.call(this, excludeWhole);
  }

  toContinued(): number[] {
    if (isUndefined(this)) {
      return [];
    }
    if (isInfinite(this)) {
      return [Number(this.s) * Infinity, 1];
    }
    return Fraction.prototype.toContinued.call(this);
  }

  clone(): DeciNumber {
    return new DeciNumber(this);
  }

  isZero(): boolean {
    return this.equals(ZERO);
  }

  static undefined() {
    return N(undefined);
  }

  static infinite(s: -1 | 1 = 1) {
    return N({ infinite: true, s });
  }
}

export const ZERO = N(0);
export const ONE = N(1);
export const TWO = N(2);
