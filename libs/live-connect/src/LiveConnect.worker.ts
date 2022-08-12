/* eslint-disable no-restricted-globals */
import { RPC } from '@mixer/postmessage-rpc';
import { nanoid } from 'nanoid';
import type { RPCResponse, SubscriptionId } from './types';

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

interface SubscribeParams {
  url: string;
  pollIntervalSeconds?: number;
}

interface UnsubscribeParams {
  subscriptionId: SubscriptionId;
}

interface Subscription {
  params: SubscribeParams;
  timer?: ReturnType<typeof setTimeout>;
  lastBody?: string;
}

const subscriptions = new Map<SubscriptionId, Subscription>();

const schedule = (subscriptionId: SubscriptionId) => {
  const sub = subscriptions.get(subscriptionId);
  if (sub) {
    setTimeout(async () => {
      try {
        const resp = await fetch(sub.params.url);
        const body = await resp.text();
        const { lastBody } = sub;
        if (lastBody !== body) {
          sub.lastBody = body;
          const newResponse: RPCResponse = {
            headers: resp.headers,
            body,
            ok: resp.ok,
            redirected: resp.redirected,
            status: resp.status,
            statusText: resp.statusText,
            type: resp.type,
            url: resp.url,
          };
          await rpc.call('notify', { subscriptionId, newResponse });
        }
      } catch (err) {
        await rpc.call('notify', { subscriptionId, err });
      } finally {
        schedule(subscriptionId);
      }
    }, (sub.params.pollIntervalSeconds || 10) * 1000);
  }
};

rpc.expose<SubscribeParams>('subscribe', async (params) => {
  const subscriptionId = nanoid();
  subscriptions.set(subscriptionId, { params });
  schedule(subscriptionId);
  return subscriptionId;
});

rpc.expose<UnsubscribeParams>('unsubscribe', async ({ subscriptionId }) => {
  const sub = subscriptions.get(subscriptionId);
  if (sub) {
    if (sub.timer) {
      clearTimeout(sub.timer);
    }
    subscriptions.delete(subscriptionId);
  }
});

export {};
