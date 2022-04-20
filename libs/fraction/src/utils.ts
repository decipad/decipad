import Fraction from 'fraction.js/bigfraction';
import type { FractionLike } from '.';

type AnyObject = Record<string, unknown>;

export const isFractionLike = (a: unknown): a is FractionLike => {
  const f = a as AnyObject;
  return !!f && 'n' in f && 'd' in f && 's' in f;
};

export const toFraction = (f: FractionLike): Fraction => {
  return new Fraction(f);
};
