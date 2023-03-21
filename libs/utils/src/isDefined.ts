export const isDefined = <T, TN extends NonNullable<T>>(a: T): a is TN =>
  a != null;
