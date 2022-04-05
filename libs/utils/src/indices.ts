export function* indices(iter: Iterable<unknown>): Iterable<number> {
  let index = 0;
  /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
  for (const _ of iter) {
    yield index;
    index += 1;
  }
}
