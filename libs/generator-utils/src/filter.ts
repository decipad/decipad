type FilterFunction<T> = (value: T) => boolean;

export const filter = async function* filter<T>(
  values: AsyncGenerator<T>,
  filterFn: FilterFunction<T>
): AsyncGenerator<T> {
  for await (const v of values) {
    if (filterFn(v)) {
      yield v;
    }
  }
};
