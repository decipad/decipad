import Fraction from '.';

export const lessOrEqualThan = (a: Fraction, b: Fraction): boolean => {
  return a.compare(b) <= 0;
};

export const lessThan = (a: Fraction, b: Fraction): boolean => {
  return a.compare(b) < 0;
};

export const greaterThanOrEqualTo = (a: Fraction, b: Fraction): boolean => {
  return a.compare(b) >= 0;
};

export const greaterThan = (a: Fraction, b: Fraction): boolean => {
  return a.compare(b) > 0;
};
