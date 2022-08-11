/* eslint-disable no-restricted-globals */
import { RPC } from '@mixer/postmessage-rpc';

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

rpc.expose<{ a: number; b: number }>('add', async ({ a, b }) => a + b);

export {};
