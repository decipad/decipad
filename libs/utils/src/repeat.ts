export const repeat = <T>(value: T, length: number) =>
  Array.from({ length }, () => value);
