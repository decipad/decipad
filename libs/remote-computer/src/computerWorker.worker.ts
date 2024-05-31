/* eslint-disable no-console */
/* eslint-disable no-restricted-globals */
// import './utils/workerPolyfills';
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
import { hydrateComputeDeltaRequest } from './codec/decodeComputeDeltaRequest';

const computer = getComputer();

setErrorReporter((error) => {
  console.error('worker: error', error);
});

const rpc = createWorkerWorker({
  postMessage: (data) => {
    console.log('worker: sending message', data);
    self.postMessage(data);
  },
  readMessages: (cb) => {
    const previousOnMessage = self.onmessage;
    self.onmessage = (ev) => {
      console.log('worker: got message', ev.data);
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
    console.log('worker: subscribe', options);
    const { type: methodName, params } = options;
    const observable = computer[methodName].observe(
      ...params
    ) as Observable<TSubj>;
    const subscription = observable.subscribe(notify);
    return () => subscription.unsubscribe();
  },
});

rpc.expose<SerializedComputeDeltaRequest>('pushComputeDelta', async (req) => {
  console.log(
    'worker: received pushComputeDelta',
    JSON.stringify(req, null, 2)
  );
  return computer.pushComputeDelta(await hydrateComputeDeltaRequest(req));
});
