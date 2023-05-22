export function getDefined<T>(
  o: T | null | undefined | void,
  message: string | (() => string) = 'is not defined'
): T {
  if (o == null) {
    const m = typeof message === 'function' ? message() : message;
    throw new TypeError(m);
  }
  return o;
}
