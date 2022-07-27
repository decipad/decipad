import type Fraction from '.';

export const min = (a: Fraction, b: Fraction): Fraction => {
  if (a.compare(b) < 0) {
    return a;
  }
  return b;
};
