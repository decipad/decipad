import { RPC } from '@mixer/postmessage-rpc';
// eslint-disable-next-line import/no-webpack-loader-syntax, import/no-unresolved
import LiveConnectWorker from 'worker-loader!./LiveConnect.worker';

// interface StartWorkerResult {
//   worker: Worker;
//   rpc: RPC;
// }

export const startWorker = async () => {
  console.log('starting worker...');
  const worker = new LiveConnectWorker();

  const rpc = new RPC({
    target: {
      postMessage: (data) => {
        console.log('[client] post message', data);
        worker.postMessage(data);
      },
    },
    receiver: {
      readMessages: (cb) => {
        console.log('[client]: readMessages');
        const listener = (ev: MessageEvent) => {
          console.log('[client] received message', ev.data);
          cb({ ...ev, origin: '*' });
        };
        worker.addEventListener('message', listener);

        return () => worker.removeEventListener('message', listener);
      },
    },
    serviceId: 'live-connect',
  });

  console.log('worker', worker);

  return { worker, rpc };
};
