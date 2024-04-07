export const queuedGen = <T>() => {
  const queue: Array<T> = [];
  let done = false;
  let signalP: (() => void) | undefined;

  const wait = () =>
    new Promise<void>((resolve) => {
      signalP = resolve;
    });

  const signal = () => {
    if (signalP) {
      signalP();
      signalP = undefined;
    }
  };

  return {
    push: (value: T): void => {
      queue.push(value);
      signal();
    },
    end: () => {
      done = true;
      signal();
    },
    async *gen(): AsyncGenerator<T> {
      while (true) {
        while (queue.length) {
          const next = queue.shift() as T;
          yield next;
        }
        if (done) {
          return;
        }
        // eslint-disable-next-line no-await-in-loop
        await wait();
      }
    },
  };
};
