/* eslint-disable no-console */
/* eslint-disable no-restricted-globals */
// eslint-disable-next-line no-restricted-imports
import { getComputer } from '@decipad/computer';
import { createWorkerWorker } from '@decipad/remote-computer-worker/worker';
import type { SubscribeOptions } from './types';

// eslint-disable-next-line no-console
console.debug('Starting computer worker...', self);

const computer = getComputer();

const rpc = createWorkerWorker({
  postMessage: (data) => {
    // self.postMessage(data);
  },
  readMessages: (cb) => {
    const previousOnMessage = self.onmessage;
    self.onmessage = (ev) => {
      console.log('message', ev.data);
      cb(ev);
    };
    return () => {
      self.onmessage = previousOnMessage;
    };
  },
  subscribe: (options: SubscribeOptions, notify) => {
    console.log('subscribe', options);
    const observeParams = options.options[1];
    const observable = computer[options.type].observe(observeParams);
    const subscription = observable.subscribe(notify);
    return () => subscription.unsubscribe();
  },
});

// rpc.expose<ComputeDeltaRequest>('pushComputeDelta', (req) =>
//   computer.pushComputeDelta(req)
// );

export {};
