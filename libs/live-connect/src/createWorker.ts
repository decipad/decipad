import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import type { SubscribeParams } from './types';

export const createWorker = () => {
  const worker = new Worker(
    new URL('./LiveConnect.worker.bundle.js', import.meta.url),
    { type: 'module' }
  );
  return createWorkerClient<SubscribeParams>(worker);
};
