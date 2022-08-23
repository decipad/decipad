// @ts-nocheck
/* eslint-disable no-restricted-globals */
import { tryImport } from '@decipad/import';
import { Result } from '@decipad/computer';
import { RPC } from '@mixer/postmessage-rpc';
import { nanoid } from 'nanoid';
import { dequal } from 'dequal';
import { createRPCResponse } from './createResponse';
import type {
  Observe,
  SubscribeParams,
  Subscription,
  SubscriptionId,
} from './types';

// worker poolyfill shenanigans
global.document = {
  documentElement: {
    currentStyle: 'fake',
  },
};
global.window = {
  navigator: {
    platform: 'fake',
  },
  addEventListener: () => undefined,
};
global.Element = {
  prototype: {
    matches: () => false,
  },
};
// lolworker
global.requestAnimationFrame = (cb) => setTimeout(cb, 0);
global.cancelAnimationFrame = (timer) => clearTimeout(timer);

const rpc = new RPC({
  target: {
    postMessage: (data) => {
      self.postMessage(data);
    },
  },
  receiver: {
    readMessages: (cb) => {
      const listener = (ev: MessageEvent) => {
        cb(ev);
      };
      self.addEventListener('message', listener);
      return () => self.removeEventListener('message', listener);
    },
  },
  serviceId: 'live-connect',
});

interface UnsubscribeParams {
  subscriptionId: SubscriptionId;
}

const subscriptions = new Map<SubscriptionId, Subscription>();

const tryImportHere = async (subscriptionId: SubscriptionId) => {
  const sub = subscriptions.get(subscriptionId);
  if (sub) {
    try {
      const result = await tryImport(
        new URL(sub.params.url),
        sub.params.source,
        {
          useFirstRowAsHeader: sub.params.useFirstRowAsHeader,
          columnTypeCoercions: sub.params.columnTypeCoercions,
        }
      );
      sub.notify(result);
    } catch (err) {
      await rpc.call('notify', { subscriptionId, err });
    } finally {
      schedule(subscriptionId);
    }
  }
};

const schedule = (subscriptionId: SubscriptionId) => {
  const sub = subscriptions.get(subscriptionId);
  if (sub) {
    setTimeout(
      () => tryImportHere(subscriptionId),
      (sub.params.pollIntervalSeconds || 10) * 1000
    );
  }
};

const notify = (subscriptionId: string) => {
  return async (result: Result.Result) => {
    let lastResult: Result.Result | undefined;
    if (!dequal(lastResult, result)) {
      lastResult = result;
      const newResponse = createRPCResponse(result);
      await rpc.call('notify', { subscriptionId, newResponse });
    }
  };
};

const unsubscribe = (subscriptionId: string) => {
  const sub = subscriptions.get(subscriptionId);
  if (sub) {
    if (sub.timer) {
      clearTimeout(sub.timer);
    }
    if (sub.subscription) {
      sub.subscription.unsubscribe();
    }
    subscriptions.delete(subscriptionId);
  }
};

const hasCircularDependency = (subscriptionRequest: Subscription): boolean => {
  // detect find out if we're already subscribed
  for (const subscription of subscriptions.values()) {
    if (
      subscription.params.source === subscriptionRequest.params.source &&
      subscription.params.url === subscriptionRequest.params.url
    ) {
      return true;
    }
  }
  return false;
};

const subscribe = async (params: SubscribeParams) => {
  const subscriptionId = nanoid();
  const subscription = { params, notify: notify(subscriptionId) };
  try {
    subscriptions.set(subscriptionId, subscription);
    if (params.source === 'decipad') {
      const { startNotebook } = await import('./notebook');
      await startNotebook(subscription, observe(subscriptionId));
    } else {
      schedule(subscriptionId);
      setTimeout(() => {
        tryImportHere(subscriptionId);
      }, 0);
    }
    return subscriptionId;
  } catch (err) {
    console.error(
      `Worker: error caught on subscribe for url ${params.url}: ${
        (err as Error).message
      }`,
      err
    );
    throw err;
  }
};

const observe =
  (parentSubscriptionId: string): Observe =>
  async (subscriptionRequest: Subscription) => {
    try {
      if (hasCircularDependency(subscriptionRequest)) {
        throw new Error(
          `Circular dependency detected for ${subscriptionRequest.params.url}`
        );
      }
      const subscriptionId = await subscribe(subscriptionRequest.params);
      let closed = false;
      return {
        get closed() {
          return closed;
        },
        unsubscribe: () => {
          closed = true;
          unsubscribe(subscriptionId);
        },
      };
    } catch (err) {
      rpc.call('notify', {
        subscriptionId: parentSubscriptionId,
        error: (err as Error).message,
      });
    }
    return undefined;
  };

rpc.expose<SubscribeParams>('subscribe', subscribe);

rpc.expose<UnsubscribeParams>('unsubscribe', async ({ subscriptionId }) => {
  unsubscribe(subscriptionId);
});

export {};
