/* eslint-disable no-console */
import { createMockWorkerPair } from './createMockWorkerPair';
import { createWorkerWorker } from '../worker/createWorkerWorker';
import { createWorkerClient } from '../client/createWorkerClient';

describe('remote computer worker integration tests', () => {
  it('can send and receive simple results', () => {
    const [w1, w2, connect] = createMockWorkerPair();
    // eslint-disable-next-line no-async-promise-executor
    return new Promise<void>(async (resolve, reject) => {
      try {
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
          subscribe: (options, notify) => {
            expect(options).toEqual({ a: 1 });
            setTimeout(() => {
              notify({ b: 2 });
            }, 0);

            return () => {
              console.log('worker unsubscribed');
            };
          },
        });

        // client
        const client = createWorkerClient(w2);
        connect();

        await client.subscribe({ a: 1 }, (err, notificationParams) => {
          expect(err).toBeUndefined();
          expect(notificationParams).toEqual({ b: 2 });
          resolve();
        });
      } catch (err) {
        reject(err);
      }
    });
  });
});
