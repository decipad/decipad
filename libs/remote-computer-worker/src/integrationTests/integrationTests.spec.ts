/* eslint-disable no-console */
import { noop } from '@decipad/utils';
import { createMockWorkerPair } from './createMockWorkerPair';
import { createWorkerWorker } from '../worker/createWorkerWorker';
import { createWorkerClient } from '../client/createWorkerClient';
import { N } from '@decipad/number';

interface RunTestParams {
  subscribe: (
    options: object,
    notifyFn: (notifyParams: object) => void
  ) => () => void;
  subscribeParams: object;
  notify: (err: Error | undefined, params?: object) => unknown;
}

describe('remote computer worker integration tests', () => {
  const runTest = async ({
    subscribe,
    subscribeParams,
    notify,
  }: RunTestParams) => {
    const [w1, w2, connect] = createMockWorkerPair();
    // worker
    createWorkerWorker({
      postMessage: (message) => w1.postMessage(message),
      readMessages: (cb) => {
        const listener: EventListener = (ev: Event) => {
          cb(ev as MessageEvent);
        };
        w1.addEventListener('message', listener);
        return () => w1.removeEventListener('message', listener);
      },
      subscribe,
    });

    const client = createWorkerClient(w2);
    connect();

    await client.subscribe(subscribeParams, notify);
  };

  it('can send and receive simple objects', () => {
    // eslint-disable-next-line no-async-promise-executor
    return new Promise<void>(async (resolve) => {
      runTest({
        subscribe: (options, notify) => {
          expect(options).toEqual({ a: 1 });
          setTimeout(() => {
            notify({ b: 2 });
          }, 0);

          return noop;
        },
        subscribeParams: { a: 1 },
        notify: (err, notificationParams) => {
          expect(err).toBeUndefined();
          expect(notificationParams).toEqual({ b: 2 });
          resolve();
        },
      });
    });
  });

  it('can send and receive simple results', () => {
    // eslint-disable-next-line no-async-promise-executor
    return new Promise<void>(async (resolve) => {
      runTest({
        subscribe: (options, notify) => {
          expect(options).toEqual({ a: 1 });
          setTimeout(() => {
            notify({ result: { type: { kind: 'number' }, value: N(10) } });
          }, 0);

          return noop;
        },
        subscribeParams: { a: 1 },
        notify: (err, notificationParams) => {
          expect(err).toBeUndefined();
          expect(notificationParams).toMatchObject({
            result: { type: { kind: 'number' }, value: N(10) },
          });
          resolve();
        },
      });
    });
  });
});
