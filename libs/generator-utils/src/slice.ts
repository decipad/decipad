export const slice = async function* slice<T>(
  gen: AsyncGenerator<T>,
  start: number,
  end: number
): AsyncGenerator<T> {
  // if (start === 0 && end === Infinity) {
  //   return gen;
  // }
  let n = -1;
  for await (const v of gen) {
    n += 1;
    if (n === end) {
      break;
    }
    if (n >= start) {
      yield v;
    }
  }
};
