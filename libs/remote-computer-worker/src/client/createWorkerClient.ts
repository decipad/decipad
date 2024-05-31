import { fnQueue } from '@decipad/fnqueue';
// eslint-disable-next-line no-restricted-imports
import type {
  TBaseNotificationParams,
  TSerializedNotificationParams,
} from '../types';
import type { ClientWorkerContext } from './types';
import { SharedRPC } from '../utils/SharedRPC';
import { defaultDecodeNotification } from './defaultDecodeNotification';
import type { PromiseOrType } from '@decipad/utils';

export type SubscriptionId = string;

export type SubscriptionListener<TSubscriptionParams, TNotificationParams> = (
  error: Error | undefined,
  subscriptionParams: TSubscriptionParams,
  response: TNotificationParams
) => void;

export type Subscription<TSubscriptionParams, TNotificationParams> = {
  subscriptionParams: TSubscriptionParams;
  listener: SubscriptionListener<TSubscriptionParams, TNotificationParams>;
};

export type Unsubscribe = () => void;

export interface RemoteWorker<TSubscriptionParams, TNotificationParams> {
  subscribe: (
    props: TSubscriptionParams,
    listener: SubscriptionListener<TSubscriptionParams, TNotificationParams>
  ) => Promise<Unsubscribe>;
  terminate: () => void;
  call: <T>(method: string, params: object) => Promise<T>;
  worker: Worker;
}

const createRPCWorker = (worker: Worker) => {
  return new SharedRPC({
    target: {
      postMessage: (data) => {
        worker.postMessage(data);
      },
    },
    receiver: {
      readMessages: (cb) => {
        worker.addEventListener('message', (ev) => {
          console.log('RPC client: got message', ev.data);
          cb(ev);
        });

        return () => {
          worker.removeEventListener('message', cb);
        };
      },
    },
    serviceId: 'remote-computer-worker',
  });
};

export type TransformNotification<
  TSubscriptionParams,
  TSerNotificationParams,
  TNotificationParams
> = (
  ctx: ClientWorkerContext,
  subscriptionParams: TSubscriptionParams,
  notification: TSerNotificationParams
) => PromiseOrType<TNotificationParams>;

export const createWorkerClient = <
  TSubscriptionParams,
  TNotificationParams = TBaseNotificationParams<object>,
  TSerNotificationParams = TSerializedNotificationParams<object>
>(
  worker: Worker,
  transformNotification: TransformNotification<
    TSubscriptionParams,
    TSerNotificationParams,
    TNotificationParams
  > = defaultDecodeNotification as unknown as TransformNotification<
    TSubscriptionParams,
    TSerNotificationParams,
    TNotificationParams
  >
): RemoteWorker<TSubscriptionParams, TNotificationParams> => {
  const subscribers = new Map<
    SubscriptionId,
    Subscription<TSubscriptionParams, TNotificationParams>
  >();
  const rpc = createRPCWorker(worker);

  const ctx: ClientWorkerContext = {
    rpc,
    finalizationRegistry: new FinalizationRegistry((valueId: string) => {
      const newRefCount = (ctx.refCounter.get(valueId) ?? 0) - 1;
      if (newRefCount <= 0) {
        ctx.refCounter.delete(valueId);
        rpc.call('releaseValue', { valueId }, false);
      } else {
        ctx.refCounter.set(valueId, newRefCount);
      }
    }),
    refCounter: new Map(),
  };

  const queue = fnQueue({
    onError: (error) => {
      // eslint-disable-next-line no-console
      console.error('Worker client: error in queue', error);
    },
  });

  rpc.expose<
    TSerNotificationParams & {
      error?: string;
      subscriptionId: string;
    }
  >('notify', async (notification) => {
    return queue.push(async () => {
      const { error, subscriptionId, ...restParams } = notification;
      console.log('Worker client: got notification', {
        subscriptionId,
        error,
        ...restParams,
      });
      const subscriber = subscribers.get(subscriptionId);
      if (subscriber) {
        console.log(
          'Worker client: have subscriber',
          subscriptionId,
          subscriber.subscriptionParams
        );
        subscriber.listener(
          (error != null && new Error(error)) || undefined,
          subscriber.subscriptionParams,
          await transformNotification(
            ctx,
            subscriber.subscriptionParams,
            restParams as TSerNotificationParams
          )
        );
      } else {
        console.log('Worker client: no subscriber found', subscriptionId);
      }
    });
  });

  return {
    subscribe: async (params, listener) => {
      return queue.push(async () => {
        await rpc.isReady;
        const subscriptionId = await rpc.call<string>(
          'subscribe',
          params ?? {}
        );
        console.log('Worker client: adding subscriber', subscriptionId);
        subscribers.set(subscriptionId, {
          subscriptionParams: params,
          listener,
        });
        return async () => {
          subscribers.delete(subscriptionId);
          await rpc.call('unsubscribe', { subscriptionId });
        };
      });
    },
    terminate: () => {
      subscribers.clear();
      worker.terminate();
    },
    call: async (method: string, params: object) => {
      return rpc.call(method, params);
    },
    worker,
  };
};
