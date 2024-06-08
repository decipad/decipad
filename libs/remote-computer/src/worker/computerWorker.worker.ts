import './utils/workerPolyfills';
import type { AST } from '@decipad/language-interfaces';
/* eslint-disable no-console */
/* eslint-disable no-restricted-globals */
// eslint-disable-next-line no-restricted-imports
import { getComputer } from '@decipad/computer';
import type { CreateWorkerWorkerOptions } from '@decipad/remote-computer-worker/worker';
import { createWorkerWorker } from '@decipad/remote-computer-worker/worker';
import { decodeComputeDeltaRequest } from './decode/decodeComputeDeltaRequest';
import { fnQueue } from '@decipad/fnqueue';
import { subjectEncoders } from './encode/subjectEncoders';
import { getDefined } from '@decipad/utils';
import type { SerializedComputeDeltaRequest } from './types/serializedTypes';
import type { ListenerMethodName } from './types/listeners';
import type { SubjectEncoder } from './types/types';
import type {
  TCommonSubjectName,
  TCommonTypedSubscriptionParams,
  TCommonSubject,
  TCommonSerializedSubject,
} from './types/common';
import { getObservable } from './utils/getObservable';
import { encodeRootResult } from './encode/encodeRootResult';

const computer = getComputer();

const subscribe: CreateWorkerWorkerOptions<
  TCommonTypedSubscriptionParams<TCommonSubjectName>,
  [string, TCommonSubject<TCommonSubjectName>],
  TCommonSerializedSubject<TCommonSubjectName>
>['subscribe'] = (options, notify) => {
  const { type: methodName, params } = options;
  if (!Array.isArray(params)) {
    throw new TypeError('params must be an array');
  }
  const observable = getObservable(computer, methodName, params);
  const subscription = observable.subscribe(async (value) => {
    // console.log('new value for subscription', { options, value });
    notify([methodName, await value]);
  });
  return () => subscription.unsubscribe();
};

const { rpc, remoteValueStore } = createWorkerWorker({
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
      const encode: SubjectEncoder<TCommonSubjectName> = getDefined(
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

rpc.expose<AST.Expression>('expressionResult', async (expression) => {
  return encodeRootResult(await computer.expressionResult(expression), remoteValueStore);
}

console.log('worker: ready');
