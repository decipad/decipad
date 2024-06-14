// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import { captureException } from '@sentry/browser';
import type { SubscribeParams } from '../types';
import LiveConnectWorker from './LiveConnect.worker?worker';

export const createWorker = () => {
  const worker = new LiveConnectWorker();
  worker.onerror = (err: unknown) => {
    console.error('Error caught on worker', err);
    captureException(err);
  };
  return createWorkerClient<SubscribeParams>(worker);
};
