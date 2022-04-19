import Fraction from 'fraction.js/bigfraction';
import type { FractionLike } from '.';

type AnyObject = Record<string, unknown>;

export const isFractionLike = (f: unknown): f is FractionLike => {
  return (
    Object.hasOwn(f as AnyObject, 'n') &&
    Object.hasOwn(f as AnyObject, 'd') &&
    Object.hasOwn(f as AnyObject, 's')
  );
};

export const toFraction = (f: FractionLike): Fraction => {
  return new Fraction(f);
};
