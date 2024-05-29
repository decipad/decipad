/* eslint-disable no-console */
/* eslint-disable no-restricted-globals */
import '../utils/workerPolyfills';
import { nanoid } from 'nanoid';
import type { Result, SerializedType } from '@decipad/language-interfaces';
import { Unknown } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { SharedRPC } from '../utils/SharedRPC';
import type { PromiseOrType } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { encodeString } from './encodeString';
import { initialBufferSize, maxBufferSize, pageSize } from './defaultConfig';
import { encodeColumn } from './encodeColumn';
import type { RemoteValueStore } from '../types';
import { defaultSerializeNotification } from './defaultSerializeNotification';

export interface RemoteValueReference {
  type: 'remote-value-ref';
  id: string;
}

export interface InlineValueReference {
  type: 'inline-value-ref';
  serialized: ArrayBuffer;
}

export interface RemoteValue {
  type: SerializedType;
  value: Result.OneResult;
}

export type ValueReference = RemoteValueReference | InlineValueReference;

export type TUnsubscribe = () => void;

const unknownRemoteValue: RemoteValue = {
  type: { kind: 'anything' },
  value: Unknown,
};

export interface CreateWorkerWorkerOptions<
  TNotifyParams extends object = object
> {
  postMessage: (data: unknown) => void;
  readMessages: (cb: (ev: MessageEvent) => void) => () => void;
  subscribe: <TSubscribeOptions extends object = object>(
    options: TSubscribeOptions,
    listener: (notificationParams: TNotifyParams) => unknown
  ) => PromiseOrType<TUnsubscribe>;
  serializeNotificationFromStore?: (
    remoteValueStore: RemoteValueStore
  ) => (notification: object) => Promise<TNotifyParams>;
}

export const createWorkerWorker = ({
  postMessage,
  readMessages,
  subscribe,
  serializeNotificationFromStore,
}: CreateWorkerWorkerOptions) => {
  const remoteValueStore: Map<string, RemoteValue> = new Map();
  const serializeNotification = (
    serializeNotificationFromStore ?? defaultSerializeNotification
  )(remoteValueStore);

  const serializeTable = async (
    type: Result.Result['type'],
    value: Result.Result['value']
  ): Promise<ArrayBuffer> => {
    if (type.kind !== 'table' && type.kind !== 'materialized-table') {
      throw new TypeError(`Expected table-like type and got ${type.kind}`);
    }
    let offset = 0;
    if (!Array.isArray(value)) {
      throw new TypeError('Table: Expected array');
    }

    const targetBuffer = new Value.GrowableDataView(
      new ArrayBuffer(initialBufferSize, {
        maxByteLength: maxBufferSize,
      }),
      { pageSize }
    );

    targetBuffer.setUint32(offset, value.length);
    offset += 4;

    let colIndex = -1;
    for (const col of value) {
      colIndex += 1;
      const encoderType =
        typeof col === 'function' ? 'column' : 'materialized-column';
      const encoderSType: SerializedType = {
        kind: encoderType,
        cellType: type.columnTypes[colIndex],
        indexedBy: type.indexName,
      };
      const valueId = nanoid();
      remoteValueStore.set(valueId, { type: encoderSType, value: col });
      // just send the id of the value so that it can be streamed later
      offset = encodeString(targetBuffer, offset, valueId);
    }

    return targetBuffer.seal(offset);
  };

  const rpc = new SharedRPC({
    target: {
      postMessage,
    },
    receiver: {
      readMessages,
    },
    serviceId: 'remote-computer-worker',
  });

  rpc.on('error', (error) => {
    console.error(error);
  });

  rpc.expose(
    'getValue',
    async ({
      valueId,
      start = 0,
      end = Infinity,
    }: {
      valueId: string;
      start: number;
      end: number;
    }): Promise<ArrayBuffer> => {
      const value = remoteValueStore.get(valueId) ?? unknownRemoteValue;
      if (
        value.type.kind === 'column' ||
        value.type.kind === 'materialized-column'
      ) {
        // serialize column
        return encodeColumn(value.type, value.value, start, end);
      }

      // serialize table
      return serializeTable(value.type, value.value);
    }
  );

  // This is called by the client to garbage-collect a value
  rpc.expose('releaseValue', ({ valueId }: { valueId: string }) => {
    remoteValueStore.delete(valueId);
  });

  const subscriptions = new Map<string, TUnsubscribe>();

  rpc.expose('subscribe', async (params: object) => {
    await rpc.isReady;
    const subscriptionId = nanoid();
    const unsubscribe = await subscribe(params, async (notification) => {
      if (subscriptions.has(subscriptionId)) {
        try {
          const serializedNotification = await serializeNotification({
            subscriptionId,
            ...notification,
          });
          await rpc.call('notify', serializedNotification);
        } catch (err) {
          console.error(err);
          throw err;
        }
      } else {
        console.warn(`Subscription id ${subscriptionId} not found`);
      }
    });
    subscriptions.set(subscriptionId, unsubscribe);
    return subscriptionId;
  });

  rpc.expose(
    'unsubscribe',
    ({ subscriptionId }: { subscriptionId: string }) => {
      const unsubscribe = subscriptions.get(subscriptionId);
      if (unsubscribe) {
        unsubscribe();
        subscriptions.delete(subscriptionId);
      }
    }
  );

  return rpc;
};
