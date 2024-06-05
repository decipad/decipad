/* eslint-disable no-console */
/* eslint-disable no-restricted-globals */
// eslint-disable-next-line no-restricted-imports
import { getComputer } from '@decipad/computer';
import {
  createWorkerWorker,
  type CreateWorkerWorkerOptions,
} from '@decipad/remote-computer-worker/worker';
import type {
  ListenerMethodName,
  SerializedComputeDeltaRequest,
  TMethodSubject,
  TSubscriptionParams,
  SerializedSubject,
  SubjectEncoder,
} from './types';
import { type Observable } from 'rxjs';
import { decodeComputeDeltaRequest } from './decode/decodeComputeDeltaRequest';
import { fnQueue } from '@decipad/fnqueue';
import { subjectEncoders } from './encode/subjectEncoders';
import { getDefined } from '@decipad/utils';

const computer = getComputer();

const subscribe: CreateWorkerWorkerOptions<
  TSubscriptionParams<ListenerMethodName>,
  [string, TMethodSubject<ListenerMethodName>],
  SerializedSubject<ListenerMethodName>
>['subscribe'] = (options, notify) => {
  const { type: methodName, params } = options;
  if (!Array.isArray(params)) {
    throw new TypeError('params must be an array');
  }
  const observable = computer[methodName].observe(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ...(params as Array<any>)
  ) as Observable<TMethodSubject<ListenerMethodName>>;
  const subscription = observable.subscribe(async (value) => {
    // console.log('new value for subscription', { options, value });
    notify([methodName, await value]);
  });
  return () => subscription.unsubscribe();
};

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
  subscribe,
  serializeNotificationFromStore: (valueStore) => {
    return async (subscriptionId, [methodName, value]) => {
      // console.log('serializeNotificationFromStore', {
      //   valueStore,
      //   subscriptionId,
      //   methodName,
      //   value,
      // });
      const encode: SubjectEncoder<ListenerMethodName> = getDefined(
        subjectEncoders[methodName as ListenerMethodName],
        `no subject encoder for method ${methodName}`
      );
      const encodedValue = await encode(value, valueStore, subscriptionId);
      return encodedValue;
    };
  },
});

const queue = fnQueue();

rpc.expose<SerializedComputeDeltaRequest>('pushComputeDelta', async (req) =>
  queue.push(async () => {
    await rpc.isReady;
    return computer.pushComputeDelta(await decodeComputeDeltaRequest(req));
  })
);

console.log('worker: ready');
