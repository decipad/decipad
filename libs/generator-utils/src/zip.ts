export async function* zip<T1, T2>(
  gen1: AsyncGenerator<T1>,
  gen2: AsyncGenerator<T2>
): AsyncGenerator<[T1, T2]> {
  const iter1 = gen1[Symbol.asyncIterator]();
  const iter2 = gen2[Symbol.asyncIterator]();
  while (true) {
    // eslint-disable-next-line no-await-in-loop
    const [v1, v2] = await Promise.all([iter1.next(), iter2.next()]);
    if (v1.done || v2.done) {
      if (v1.value != null && v2.value != null) {
        yield [v1.value, v2.value];
      }
      break;
    }
    yield [v1.value, v2.value];
  }
}
