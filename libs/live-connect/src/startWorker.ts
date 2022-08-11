import { RPC } from '@mixer/postmessage-rpc';

interface StartWorkerResult {
  worker: Worker;
  rpc: RPC;
}

export const startWorker = async (): Promise<StartWorkerResult> => {
  const worker = new Worker(new URL('./LiveConnect.worker', import.meta.url));

  const rpc = new RPC({
    target: {
      postMessage: (data) => {
        worker.postMessage(data);
      },
    },
    receiver: {
      readMessages: (cb) => {
        const listener = cb;
        worker.addEventListener('message', listener);

        return () => worker.removeEventListener('message', listener);
      },
    },
    serviceId: 'live-connect',
  });

  await rpc.isReady;

  return { worker, rpc };
};
