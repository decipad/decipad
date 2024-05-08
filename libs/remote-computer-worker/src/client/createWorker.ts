import { RPC } from '@mixer/postmessage-rpc';
import type {
  TBaseNotificationParams,
  TSerializedNotificationParams,
} from '../types';
import {Result, SerializedType} from '@decipad/language-types';
import {nanoid} from 'nanoid';
import {encodeString} from '../worker/encodeString';
import { decodeString } from './decodeString';

export type SubscriptionId = string;

export type SubscriptionListener<TNotificationParams extends object> = (
  error: Error | undefined,
  response: TNotificationParams
) => void;

export type Unsubscribe = () => void;

export interface RemoteWorker<
  TSubscriptionParams extends object,
  TNotificationParams extends object
> {
  subscribe: (
    props: TSubscriptionParams,
    listener: SubscriptionListener<TNotificationParams>
  ) => Promise<Unsubscribe>;
  terminate: () => void;
  worker: Worker;
}

const createRPCWorker = async (worker: Worker): Promise<RPC> => {
  const rpc = new RPC({
    target: {
      postMessage: (data) => {
        worker.postMessage(data);
      },
    },
    receiver: {
      readMessages: (cb) => {
        worker.addEventListener('message', cb);

        return () => worker.removeEventListener('message', cb);
      },
    },
    serviceId: 'remote-computer-worker',
  });

  await rpc.isReady;
  return rpc;
};

interface ClientWorkerContext {
  rpc: RPC;
  finalizationRegistry: FinalizationRegistry<string>;
}

const recursiveDeserializeRemoteValue = (ctx: ClientWorkerContext, buffer: DataView, offset: number, type: SerializedType): Result.OneResult => {
  switch (type.kind) {
    case 'anything':
    case 'pending':
    case 'nothing':
    case 'type-error':
    case 'boolean':
    case 'function':
    case 'number':
    case 'row':
    case 'tree':
    case 'range':
    case 'string':
    case 'date':
      return valueDecoder(type)(buffer, offset);
    // these following types are held in the remoteValueStore
    case 'table':
    case 'materialized-table':
    case 'materialized-column':
    case 'column': {
      const [valueId, newOffset] = decodeString(buffer, offset);
      offset = newOffset;
      const value = streamingValue(ctx, valueId);
      ctx.finalizationRegistry.register(value, valueId);
      return value;
    }
  }
}

const deserializeNotification = <TMeta extends object>(
  ctx: ClientWorkerContext,
  notification: TSerializedNotificationParams<TMeta>
): TBaseNotificationParams<TMeta> => {
  return {
    ...notification,
    result: notification.result == null ? undefined : {
      type: notification.result.type,
      value: recursiveDeserializeRemoteValue(ctx, new DataView(notification.result.value), 0, notification.result.type)
    },
  };
  }
};

export const createWorker = async <
  TSubscriptionParams extends object,
  TMeta extends object
>(
  worker: Worker
): Promise<
  RemoteWorker<TSubscriptionParams, TBaseNotificationParams<TMeta>>
> => {
  const listeners = new Map<
    SubscriptionId,
    SubscriptionListener<TBaseNotificationParams<TMeta>>
  >();
  const rpc = await createRPCWorker(worker);

  const ctx = {
    rpc,
    FinalizationRegistry: new FinalizationRegistry((valueId: string) => {
      rpc.call('releaseValue', { valueId });
    })
  };

  rpc.expose<
    TSerializedNotificationParams<TMeta> & {
      error?: string;
      subscriptionId: string;
    }
  >('notify', ({ error, subscriptionId, ...restParams }) => {
    const listener = listeners.get(subscriptionId);
    if (listener) {
      try {
        listener(
          (error != null && new Error(error)) || undefined,
          deserializeNotification(ctx, restParams as TSerializedNotificationParams<TMeta>)
        );
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('Error caught while notifying subscriber', err);
      }
    }
  });

  return {
    subscribe: async (params, listener) => {
      const subscriptionId = await rpc.call<string>('subscribe', params);
      listeners.set(subscriptionId, listener);
      return async () => {
        listeners.delete(subscriptionId);
        await rpc.call('unsubscribe', { subscriptionId });
      };
    },
    terminate: () => {
      listeners.clear();
      worker.terminate();
    },
    worker,
  };
};
