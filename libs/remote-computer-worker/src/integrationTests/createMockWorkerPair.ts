/* eslint-disable no-console */
import { Subject } from 'rxjs';
import { MockWorker } from './MockWorker';
import cloneDeep from 'lodash.clonedeep';

const cloning = (handle: (data: unknown) => void) => (data: unknown) =>
  handle(cloneDeep(data));

export const createMockWorkerPair = (): [
  MockWorker,
  MockWorker,
  () => void
] => {
  let connected = false;
  const a = new Subject<unknown>();
  let aReceiveQueue: Array<unknown> = [];
  const b = new Subject<unknown>();
  let bReceiveQueue: Array<unknown> = [];

  const w1 = new MockWorker(
    cloning((data) => {
      console.log('w1', data);
      if (connected) {
        console.log('w1 connected');
        a.next(data);
      } else {
        console.log('w1 NOT connected');
        aReceiveQueue.push(data);
      }
    }),
    b
  );
  const w2 = new MockWorker(
    cloning((data) => {
      console.log('w2', data);
      if (connected) {
        console.log('w2 connected');
        b.next(data);
      } else {
        console.log('w2 NOT connected');
        bReceiveQueue.push(data);
      }
    }),
    a
  );

  const connect = () => {
    for (const m of aReceiveQueue) {
      console.log('aReceiveQueue', m);
      a.next(m);
    }
    aReceiveQueue = [];
    for (const m of bReceiveQueue) {
      console.log('bReceiveQueue', m);
      b.next(m);
    }
    bReceiveQueue = [];
    connected = true;
  };

  return [w1, w2, connect];
};
