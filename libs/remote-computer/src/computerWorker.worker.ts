/* eslint-disable no-restricted-globals */
// eslint-disable-next-line no-restricted-imports
import { getComputer } from '@decipad/computer';
import { createWorkerWorker } from '@decipad/remote-computer-worker/worker';
import type { ComputeDeltaRequest } from '.';
import type { SubscribeOptions } from './types';
import type { Subscription } from 'rxjs';

// eslint-disable-next-line no-console
console.debug('Starting computer worker...');

const computer = getComputer();

const rpc = createWorkerWorker({
  postMessage: (data) => {
    self.postMessage(data);
  },
  readMessages: (cb) => {
    self.addEventListener('message', cb);
    return () => {
      self.removeEventListener('message', cb);
    };
  },
  subscribe: (options: SubscribeOptions, notify) => {
    const observeParams = options.options[1];
    const observable = computer[options.type].observe(observeParams);
    const subscription: Subscription = observable.subscribe(notify);
    return () => subscription.unsubscribe();
  },
});

rpc.expose<ComputeDeltaRequest>('pushComputeDelta', (req) =>
  computer.pushComputeDelta(req)
);

export {};
