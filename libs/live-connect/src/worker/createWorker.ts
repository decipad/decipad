// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import { captureException } from '@sentry/browser';
import type { SubscribeParams } from '../types';

export const createWorker = () => {
  const worker = new Worker(
    // eslint-disable-next-line no-useless-concat
    new URL('LiveConnectWorker3.bundle' + '.js', import.meta.url)
  );
  worker.onerror = (err: unknown) => {
    console.error('Error caught on worker', err);
    captureException(err);
  };
  return createWorkerClient<SubscribeParams>(worker);
};
