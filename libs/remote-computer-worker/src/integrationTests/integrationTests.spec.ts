/* eslint-disable no-console */
import { MockWorker } from './MockWorker';
import { createWorkerClient } from '../client/createWorkerClient';

describe('remote computer worker integration tests', () => {
  it('can send and receive simple results', () => {
    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async (_resolve, reject) => {
      try {
        // worker
        let w: MockWorker<{ a: number }, { b: number }>;
        const workerUnsubscribe = () => {
          console.debug('unsubscribe');
        };
        const workerSubscribe = (
          params: { a: number },
          notify: (notifyParams: { b: number }) => unknown
        ) => {
          console.debug('workerSubscribe', params);
          setTimeout(() => {
            notify({ b: 2 });
          }, 100);
          return workerUnsubscribe;
        };

        w = new MockWorker({
          subscribe: workerSubscribe,
        });

        // client
        const worker = await createWorkerClient(w);

        const payload = { a: 1 };
        const clientUnsubscribe = await worker.subscribe(
          payload,
          (error, response) => {
            if (error) {
              console.error(error);
              throw error;
            }
            console.log('response', response);
            clientUnsubscribe();
          }
        );
      } catch (err) {
        reject(err);
      }
    });
  });
});
