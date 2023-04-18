export const from = async function* from<T>(
  values: ReadonlyArray<T>
): AsyncGenerator<T> {
  for (const v of values) {
    yield v;
  }
};
