export const from = async function* from<T>(
  values: ReadonlyArray<T> | Promise<ReadonlyArray<T>>
): AsyncGenerator<T> {
  for (const v of await values) {
    yield v;
  }
};
