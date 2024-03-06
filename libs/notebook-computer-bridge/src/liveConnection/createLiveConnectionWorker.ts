import { LiveConnectionWorker } from './types';

export const createLiveConnectionWorker =
  async (): Promise<LiveConnectionWorker> => {
    const { createWorker } = await import('./createWorker');
    return await createWorker();
  };
