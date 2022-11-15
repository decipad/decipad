/* eslint-disable no-param-reassign */
import { LiveConnectionWorker, createWorker } from '@decipad/live-connect';
import { ImportElementSource } from '@decipad/editor-types';
import {
  LiveConnectionsState,
  LiveConnectionWorkerState,
  LiveConnectionWorkerProxy,
  LiveConnectionWorkerProxyState,
} from './types';

type WorkerStateMap = Map<string, LiveConnectionWorkerProxyState>;

const workerKey = (source: ImportElementSource, url: string) => {
  if (source === 'decipad') {
    // need to remove the hash part of the url
    const u = new URL(url);
    return `${source}:${u.hostname}${u.href}`;
  }
  return `${source}:${url}`;
};

const createWorkerProxy = (
  workerState: LiveConnectionWorkerState,
  onWorkerDestroy: () => void
): LiveConnectionWorkerProxy => {
  const subscribe = (
    ...props: Parameters<LiveConnectionWorker['subscribe']>
  ) => {
    workerState.refCount += 1;
    return workerState.worker.subscribe(...props);
  };

  const terminate = () => {
    workerState.refCount -= 1;
    if (workerState.refCount === 0) {
      workerState.worker.terminate();
      onWorkerDestroy();
    }
  };

  const forceTerminate = () => {
    workerState.worker.terminate();
    onWorkerDestroy();
  };

  return {
    subscribe,
    terminate,
    forceTerminate,
    worker: workerState.worker.worker,
  };
};

export const liveConnections = (): LiveConnectionsState => {
  const workersStates: WorkerStateMap = new Map();

  const createWorkerState = async (
    source: ImportElementSource,
    url: string
  ): Promise<LiveConnectionWorkerProxyState> => {
    const key = workerKey(source, url);
    const coreState = {
      refCount: 0,
      worker: await createWorker(source, url),
    };
    const onWorkerDestroy = () => {
      workersStates.delete(key);
    };
    const workerState = {
      ...coreState,
      worker: createWorkerProxy(coreState, onWorkerDestroy),
    };
    workersStates.set(key, workerState);
    return workerState;
  };

  const getOrCreateWorker = async (
    source: ImportElementSource,
    url: string
  ): Promise<LiveConnectionWorker> => {
    const key = workerKey(source, url);
    let workerState = workersStates.get(key);
    if (!workerState) {
      workerState = await createWorkerState(source, url);
    }
    return workerState.worker;
  };

  const closeAll = () => {
    for (const workerState of workersStates.values()) {
      workerState.worker.forceTerminate();
    }
    workersStates.clear();
  };

  return {
    workersStates,
    getOrCreateWorker,
    closeAll,
  };
};
