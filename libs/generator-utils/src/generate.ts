/* eslint-disable no-await-in-loop */
type GenerateFunction<T> = (done: () => void) => T | Promise<T>;

export const generate = async function* generate<T>(
  generateFn: GenerateFunction<T>
): AsyncGenerator<T> {
  let done = false;
  const setDone = () => {
    done = true;
  };
  do {
    const value = generateFn(setDone);
    if (!done) {
      yield await value;
    }
  } while (!done);
};
