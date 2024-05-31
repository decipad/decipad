/* eslint-disable no-console */
/* eslint-disable no-restricted-globals */
// eslint-disable-next-line no-restricted-imports
import { getComputer } from '@decipad/computer';
import { createWorkerWorker } from '@decipad/remote-computer-worker/worker';
import type {
  ListenerMethodName,
  SerializedComputeDeltaRequest,
  TListener,
  TMethodSubject,
  TSubscriptionParams,
} from './types';
import type { Observable } from 'rxjs';
import { decodeComputeDeltaRequest } from './codec/decodeComputeDeltaRequest';
import { fnQueue } from '@decipad/fnqueue';

const computer = getComputer();

const rpc = createWorkerWorker({
  postMessage: (data) => {
    self.postMessage(data);
  },
  readMessages: (cb) => {
    const previousOnMessage = self.onmessage;
    self.onmessage = (ev) => {
      cb(ev);
    };
    return () => {
      console.log('worker: unsubscribe');
      self.onmessage = previousOnMessage;
    };
  },
  subscribe: <
    TMethodName extends ListenerMethodName,
    TSubParams extends TSubscriptionParams<TMethodName>
  >(
    options: TSubParams,
    notify: TListener<TMethodName, TMethodSubject<TMethodName>>
  ) => {
    const { type: methodName, params } = options;
    if (!Array.isArray(params)) {
      throw new TypeError('params must be an array');
    }
    const observable = computer[methodName].observe(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(params as Array<any>)
    ) as Observable<TMethodSubject<TMethodName>>;
    const subscription = observable.subscribe((value) => {
      console.log('new value for subscription', { options, value });
      notify(value);
    });
    return () => subscription.unsubscribe();
  },
});

const queue = fnQueue();

rpc.expose<SerializedComputeDeltaRequest>('pushComputeDelta', async (req) =>
  queue.push(async () => {
    await rpc.isReady;
    return computer.pushComputeDelta(await decodeComputeDeltaRequest(req));
  })
);
