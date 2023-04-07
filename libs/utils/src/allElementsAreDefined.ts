export const allElementsAreDefined = <T>(
  arr: Array<T | undefined>
): arr is Array<T> => arr.every((elem) => elem != null);
