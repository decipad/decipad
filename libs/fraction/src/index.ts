import FFraction from 'fraction.js/bigfraction';
import { FractionLike, isFractionLike } from './isFractionLike';

(BigInt.prototype as unknown as { toJSON: () => string }).toJSON =
  function toJSON() {
    return this.toString();
  };

/* eslint-disable */
(FFraction as any).prototype[Symbol.for('nodejs.util.inspect.custom')] =
  function stringifyFractionForNodeConsole(_depth: any, options: any) {
    return `Fraction { ${options.stylize(this.toString(), 'number')} }`;
  };

class Fraction extends FFraction {
  static from(
    n: Fraction | FractionLike | number | string | bigint,
    d?: bigint | number
  ): Fraction {
    if (d != null) {
      return Fraction.from(n).div(Fraction.from(d));
    }
    if (n instanceof Fraction) {
      return n;
    }
    if (isFractionLike(n)) {
      return new Fraction(n.s * n.n, n.d);
    }
    return new Fraction(n);
  }
}

export default Fraction;

export const ZERO = Fraction.from(0);
export const ONE = Fraction.from(1);

export const F = (n: number | bigint | FractionLike): Fraction => {
  if (isFractionLike(n)) {
    return new Fraction(n.n * n.s, n.d);
  }
  return new Fraction(n);
};

export * from './utils';
export * from './isFractionLike';
export * from './min';
export * from './max';
