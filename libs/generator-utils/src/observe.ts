export async function* observe<T>(
  gen: AsyncGenerator<T>,
  observer: (v: T) => unknown
): AsyncGenerator<T> {
  for await (const value of gen) {
    observer(value);
    yield value;
  }
}
