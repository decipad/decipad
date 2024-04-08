export const queuedGen = <T>() => {
  const queue: Array<T> = [];
  let done = false;
  let signalCB: (() => void) | undefined;
  let flushedCB: (() => void) | undefined;

  const waitForSignal = () => {
    const previousSignalCB = signalCB;
    return new Promise<void>((resolve) => {
      signalCB = resolve;
    }).then(() => {
      previousSignalCB?.();
      signalCB = undefined;
    });
  };

  const signal = () => {
    if (signalCB) {
      signalCB();
      signalCB = undefined;
    }
  };

  const waitForFlushed = () => {
    const previousFlushedCB = flushedCB;
    return new Promise<void>((resolve) => {
      flushedCB = resolve;
    }).then(() => {
      previousFlushedCB?.();
      flushedCB = undefined;
    });
  };

  const signalFlushed = () => {
    if (flushedCB) {
      flushedCB();
      flushedCB = undefined;
    }
  };

  return {
    push: (value: T): Promise<void> => {
      queue.push(value);
      signal();
      return waitForFlushed();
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
        signalFlushed();
        if (done) {
          return;
        }
        // eslint-disable-next-line no-await-in-loop
        await waitForSignal();
      }
    },
  };
};
