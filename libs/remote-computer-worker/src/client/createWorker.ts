import type { Result } from '@decipad/language-types';
import { RPC } from '@mixer/postmessage-rpc';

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
    serviceId: 'live-connect',
  });

  await rpc.isReady;

  return rpc;
};

export interface TBaseNotificationParams<TMeta extends object> {
  meta?: TMeta;
  error?: string;
  loading?: boolean;
  result?: Result.AnyResult;
}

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

  rpc.expose<
    TBaseNotificationParams<TMeta> & { error?: string; subscriptionId: string }
  >('notify', ({ error, subscriptionId, ...restParams }) => {
    const listener = listeners.get(subscriptionId);
    if (listener) {
      try {
        listener(
          (error != null && new Error(error)) || undefined,
          restParams as TBaseNotificationParams<TMeta>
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
