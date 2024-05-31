/* eslint-disable no-console */
/* eslint-disable no-restricted-globals */
// eslint-disable-next-line no-restricted-imports
import { getComputer, setErrorReporter } from '@decipad/computer';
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

const computer = getComputer();

setErrorReporter((error) => {
  console.error('worker: computer error', error);
});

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
    TSubParams extends TSubscriptionParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>,
    TL extends TListener<TMethodName, TSubj>
  >(
    options: TSubParams,
    notify: TL
  ) => {
    const { type: methodName, params } = options;
    if (!Array.isArray(params)) {
      throw new TypeError('params must be an array');
    }
    const observable = computer[methodName].observe(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(params as Array<any>)
    ) as Observable<TSubj>;
    const subscription = observable.subscribe((value) => {
      console.log('new value for subscription', { options, value });
      notify(value);
    });
    return () => subscription.unsubscribe();
  },
});

rpc.expose<SerializedComputeDeltaRequest>('pushComputeDelta', async (req) =>
  computer.pushComputeDelta(await decodeComputeDeltaRequest(req))
);
