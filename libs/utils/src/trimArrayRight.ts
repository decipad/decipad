export const trimArrayRight = <T>(arr: Array<T>): Array<T> => {
  let firstDefinedPos = arr.length - 1;
  while (firstDefinedPos >= 0 && arr[firstDefinedPos] == null) {
    firstDefinedPos -= 1;
  }
  return arr.slice(0, firstDefinedPos);
};
