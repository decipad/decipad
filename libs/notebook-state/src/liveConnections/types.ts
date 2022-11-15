import {
  ImportElementSource,
  TableCellType,
  ColIndex,
} from '@decipad/editor-types';
import { ImportResult } from '@decipad/import';

type SubscriptionListener = (
  error: Error | undefined,
  newResponse?: ImportResult
) => void;
type Unsubscribe = () => void;

interface LiveConnectionWorker {
  subscribe: (
    props: {
      options: RequestInit | undefined;
      useFirstRowAsHeader?: boolean;
      columnTypeCoercions: Record<ColIndex, TableCellType>;
      maxCellCount?: number;
    },
    listener: SubscriptionListener
  ) => Promise<Unsubscribe>;
  terminate: () => void;
  worker: Worker;
}

export interface LiveConnectionsState {
  workersStates: Map<string, LiveConnectionWorkerState>;
  getOrCreateWorker: (
    source: ImportElementSource,
    url: string
  ) => Promise<LiveConnectionWorker>;
  closeAll: () => void;
}

export interface LiveConnectionWorkerState {
  refCount: number;
  worker: LiveConnectionWorker;
}

export type LiveConnectionWorkerProxy = LiveConnectionWorker & {
  forceTerminate: () => void;
};

export interface LiveConnectionWorkerProxyState {
  refCount: number;
  worker: LiveConnectionWorkerProxy;
}
