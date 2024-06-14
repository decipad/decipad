// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck

// globalThis.Buffer = Buffer;

const isTesting = process.env.VITEST_WORKER_ID != null;

if (!isTesting) {
  globalThis.Buffer = Buffer;

  globalThis.process = {
    ...globalThis.process,
    on: () => {},
  };

  globalThis.document = {
    ...globalThis.document,
    createElement: () => ({
      setAttribute: () => {},
      style: {},
      querySelectorAll: () => [],
    }),
    querySelectorAll: () => [],
    addEventListener: () => {},
    getElementsByTagName: () => [],
  };

  globalThis.Element = {
    prototype: {
      getAttribute: () => {},
    },
  };

  globalThis.window = globalThis;
}

export {};
