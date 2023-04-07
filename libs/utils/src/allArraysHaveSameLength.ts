export const allArraysHaveSameLength = <T extends Array<unknown> | undefined>(
  arr: Array<T>
): boolean => {
  let length: number | undefined;
  for (const sub of arr) {
    if (sub == null) {
      return false;
    }
    if (length == null) {
      length = sub.length;
    } else if (length !== sub.length) {
      return false;
    }
  }
  return true;
};
