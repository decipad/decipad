// eslint-disable-next-line no-restricted-imports
import Fraction, { F, isFractionLike } from '../../fraction/src';
export const isUndefined = (n) => {
    return n instanceof DeciNumber && n.n == null && n.d == null && n.s == null;
};
export const isFinite = (n) => {
    return n instanceof DeciNumber && !isUndefined(n) && !isInfinite(n);
};
export const isInfinite = (n) => n instanceof DeciNumber && !!n.infinite;
const isSameInfinite = (a, b) => {
    return a.s === b.s;
};
const isZero = (n) => isFinite(n) && n.n === 0n;
const binOp = (a, b, op) => {
    if (isUndefined(a) || isInfinite(a)) {
        return a;
    }
    if (b instanceof DeciNumber && (isUndefined(b) || isInfinite(b))) {
        return b;
    }
    const result = op.call(a, b);
    return fromNumber(result);
};
export const isDeciNumberInput = (n) => {
    return (typeof n === 'bigint' ||
        (typeof n === 'object' &&
            n != null &&
            (n instanceof DeciNumber ||
                ('n' in n &&
                    (typeof n.n === 'number' ||
                        typeof n.n === 'bigint' ||
                        typeof n.n === 'string')) ||
                ('infinite' in n && typeof n.infinite === 'boolean'))));
};
export const fromNumber = (n, d) => {
    if (n == null) {
        return new DeciNumber({});
    }
    if (n instanceof DeciNumber) {
        if (d == null) {
            return n;
        }
        return n.div(fromNumber(d));
    }
    const tofN = typeof n;
    if (tofN === 'number' || tofN === 'bigint' || tofN === 'string') {
        if (d == null) {
            return new DeciNumber(n);
        }
        else {
            return fromNumber(n).div(fromNumber(d));
        }
    }
    if (isFractionLike(n) || isDeciNumberInput(n)) {
        return new DeciNumber(n);
    }
    throw new Error(`Could not convert ${n} of type ${typeof n} to number`);
};
export const N = fromNumber;
export class DeciNumber {
    constructor(f) {
        this.infinite = false;
        if (f == null) {
            return;
        }
        const tof = typeof f;
        if (tof === 'number') {
            if (Number.isNaN(f)) {
                return;
            }
            if (!Number.isFinite(f)) {
                this.s = BigInt(Math.sign(f));
                this.infinite = true;
                return;
            }
        }
        if (tof === 'number' || tof === 'string' || tof === 'bigint') {
            const n = F(f);
            this.n = n.n;
            this.d = n.d;
            this.s = n.s;
            return;
        }
        const ff = f;
        if (ff.d == null && ff.n == null && !ff.infinite) {
            return;
        }
        if (typeof ff.n === 'number' && !Number.isFinite(ff.n)) {
            if (Number.isNaN(ff.n)) {
                return;
            }
            if (Number.isFinite(ff.d)) {
                this.infinite = true;
                this.s = ff.s != null ? BigInt(ff.s) : 1n;
            }
            return;
        }
        if (typeof ff.d === 'number' && !Number.isFinite(ff.d)) {
            this.n = 0n;
            this.d = 1n;
            this.s = BigInt(Math.sign(Number(ff.n)) * Math.sign(Number(ff.d)));
            return;
        }
        if (!ff.d) {
            if (ff.n) {
                this.infinite = true;
                this.s = BigInt(Math.sign(Number(ff.n)) * Math.sign(Number(ff.d)));
                return;
            }
            else if (!ff.infinite) {
                return;
            }
        }
        if (isFractionLike(ff)) {
            const fraction = F(ff);
            this.n = fraction.n;
            this.d = fraction.d;
            this.s = fraction.s;
        }
        else {
            this.s = BigInt(Number(ff.s ?? 1));
            this.infinite = !!ff.infinite;
        }
    }
    abs() {
        if (isUndefined(this) || isInfinite(this)) {
            return this;
        }
        return fromNumber(Fraction.prototype.abs.call(this));
    }
    neg() {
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
    add(n) {
        return binOp(this, n, Fraction.prototype.add);
    }
    sub(n) {
        return binOp(this, n, Fraction.prototype.sub);
    }
    mul(n) {
        return binOp(this, n, Fraction.prototype.mul);
    }
    div(d) {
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
            }
            else {
                return new DeciNumber({});
            }
        }
        return binOp(this, d, Fraction.prototype.div);
    }
    excelLikeRound(n) {
        const nr = n || 0;
        const powPart = F(10).pow(F(nr));
        const roundResult = this.mul(powPart);
        return Fraction.prototype.round.call(roundResult, 0).div(powPart);
    }
    internalPow(b) {
        let result;
        if (b.compare(ZERO) < 0) {
            return this.internalPow(b.neg()).inverse();
        }
        if (b.d === 1n) {
            result = Fraction.prototype.pow.call(this, b);
        }
        if (result == null || isZero(result)) {
            const resultNumber = this.valueOf() ** b.valueOf();
            if (Number.isNaN(resultNumber)) {
                throw new TypeError(`**: result of raising to ${b.toString()} is not rational`);
            }
            return N(resultNumber);
        }
        return result;
    }
    pow(n) {
        return binOp(this, n, DeciNumber.prototype.internalPow);
    }
    gcd(n) {
        return binOp(this, n, Fraction.prototype.gcd);
    }
    lcm(n) {
        return binOp(this, n, Fraction.prototype.lcm);
    }
    mod(n) {
        return binOp(this, n, Fraction.prototype.mod);
    }
    ceil(n) {
        return binOp(this, n, Fraction.prototype.ceil);
    }
    floor(n) {
        return binOp(this, n, Fraction.prototype.floor);
    }
    round(n) {
        return binOp(this, n, DeciNumber.prototype.excelLikeRound);
    }
    inverse() {
        return binOp(this, undefined, Fraction.prototype.inverse);
    }
    simplify(eps) {
        return binOp(this, eps, Fraction.prototype.simplify);
    }
    compare(that) {
        const a = isFinite(this)
            ? this
            : ZERO.mul(typeof this.s === 'number' || typeof this.s === 'bigint'
                ? N(this.s)
                : N(1));
        const b = isFinite(that)
            ? that
            : ZERO;
        return Fraction.prototype.compare.call(a, b);
    }
    equals(that) {
        if (isUndefined(this) || isUndefined(that)) {
            return isUndefined(this) && isUndefined(that);
        }
        if (isInfinite(this) || isInfinite(that)) {
            return ((isInfinite(this) && isInfinite(that) && isSameInfinite(this, that)) ||
                false);
        }
        return Fraction.prototype.equals.call(this, that);
    }
    divisible(that) {
        return (isFinite(this) &&
            isFinite(that) &&
            Fraction.prototype.divisible.call(this, that));
    }
    //
    // calling this function can be unprecise in very large numbers
    // do not call valueOf() unless for user presentation of calculation results
    // never for the operations, use fractions for that.
    //
    // use something like `safeNumberForPrecision` if possible
    //
    valueOf() {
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
    toString(decimalPlaces) {
        if (isUndefined(this)) {
            return UNKNOWN_ASSTRING;
        }
        if (isInfinite(this)) {
            return `${this.s < 0 ? '-' : ''}∞`;
        }
        return Fraction.prototype.toString.call(this, decimalPlaces);
    }
    toLatex(excludeWhole) {
        if (isUndefined(this) || isInfinite(this)) {
            return this.toString();
        }
        return Fraction.prototype.toLatex.call(this, excludeWhole);
    }
    toFraction(excludeWhole) {
        if (isUndefined(this) || isInfinite(this)) {
            return this.toString();
        }
        return Fraction.prototype.toFraction.call(this, excludeWhole);
    }
    toContinued() {
        if (isUndefined(this)) {
            return [];
        }
        if (isInfinite(this)) {
            return [Number(this.s) * Infinity, 1];
        }
        return Fraction.prototype.toContinued.call(this);
    }
    clone() {
        return fromNumber(this);
    }
    isZero() {
        return this.equals(ZERO);
    }
    static undefined() {
        return UNDEFINED;
    }
    static infinite(s = 1) {
        return N({ infinite: true, s });
    }
}
export const UNDEFINED = N(undefined);
export const ZERO = N(0);
export const ONE = N(1);
export const TWO = N(2);
export const UNKNOWN_ASSTRING = '—';
