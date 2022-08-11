/* eslint-disable no-restricted-globals */
import { RPC } from '@mixer/postmessage-rpc';

console.log('worker HERE...');

// self.addEventListener('message', (m) => {
//   console.log('[worker message]', m);
// });

const rpc = new RPC({
  target: {
    postMessage: (data) => {
      console.log('[worker] post message', data);
      self.postMessage(data);
    },
  },
  receiver: {
    readMessages: (cb) => {
      console.log('[worker]: readMessages');
      const listener = (ev: MessageEvent) => {
        console.log('[worker] received message', ev.data);
        cb({ ...ev, origin: '*' });
      };
      self.addEventListener('message', listener);
      return () => self.removeEventListener('message', listener);
    },
  },
  serviceId: 'live-connect',
});

rpc.expose<{ a: number; b: number }>('add', ({ a, b }) => a + b);

export {};
