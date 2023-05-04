// eslint-disable-next-line no-restricted-imports
import Fraction from '@decipad/fraction';
import { N, DeciNumber, ZERO } from './DeciNumber';

export const isZero = (n: DeciNumber): boolean => {
  return n.compare(ZERO) === 0;
};

export const pow = (a: DeciNumber, b: DeciNumber): Fraction => {
  const result = N(
    Fraction.prototype.pow.call(
      a as unknown as Fraction,
      b as unknown as Fraction
    )
  );
  if (result == null || isZero(result)) {
    const resultNumber = a.valueOf() ** b.valueOf();
    if (Number.isNaN(resultNumber)) {
      throw new TypeError(
        `**: result of raising to ${b.toString()} is not rational`
      );
    }
    return N(resultNumber) as unknown as Fraction;
  }
  return result as unknown as Fraction;
};
