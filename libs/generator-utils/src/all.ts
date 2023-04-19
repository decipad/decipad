export const all = async <T>(gen: AsyncGenerator<T>): Promise<Array<T>> => {
  const acc = [];
  for await (const v of gen) {
    acc.push(v);
  }
  return acc;
};
