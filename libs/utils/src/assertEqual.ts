import { diff } from 'jest-diff';

export const assertEqual = (a: unknown, b: unknown) => {
  const d = diff(a, b);
  if (d) {
    throw new Error(d);
  }
};
