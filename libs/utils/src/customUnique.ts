// keeps the order but omits repeated elements
export const customUnique = <T>(
  all: Iterable<T>,
  equals: (a: T, b: T) => boolean
): Array<T> => {
  const result: Array<T> = [];

  const contains = (elem: T) => {
    for (const r of result) {
      if (equals(r, elem)) {
        return true;
      }
    }
    return false;
  };

  for (const elem of all) {
    if (!contains(elem)) {
      result.push(elem);
    }
  }
  return result;
};
