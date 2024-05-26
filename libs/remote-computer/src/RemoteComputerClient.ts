import type { Worker as NodeWorker } from 'node:worker_threads';
import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import type {
  Computer,
  ComputeDeltaRequest,
  BlockDependents,
  ListenerHelper,
} from '@decipad/computer-interfaces';
import { createComputerWorker } from './createComputerWorker';
import { remoteListenerHelper } from './remoteListenerHelper';

export const createRemoteComputerClientFromWorker = (
  workerWorker: Worker | NodeWorker
) => {
  const worker = createWorkerClient(workerWorker);
  class RemoteComputerClient
    implements Pick<Computer, 'pushComputeDelta' | 'blocksInUse$'>
  {
    #call<T>(method: string, params: object) {
      return worker.call<T>(method, params);
    }

    pushComputeDelta(req: ComputeDeltaRequest): Promise<void> {
      return this.#call('pushComputeDelta', req);
    }

    blocksInUse$: ListenerHelper<string[], BlockDependents[]> =
      remoteListenerHelper(worker, 'blocksInUse$');
    // blocksInUse$()
    // | 'explainDimensions$'
    // | 'getAllColumns$'
    // | 'getBlockIdAndColumnId$'
    // | 'getColumnNameDefinedInBlock$'
    // | 'getBlockIdResult$'
    // | 'getSymbolOrTableDotColumn$'
    // | 'getParseableTypeInBlock$'
    // | 'getSymbolDefinedInBlock$'
    // | 'getSetOfNamesDefined$'
    // | 'getVarResult$'
    // | 'getVarBlockId$'
    // | 'getNamesDefined$'
    // | 'results$';
  }
  return new RemoteComputerClient();
};

export const createRemoteComputerClient = () =>
  createRemoteComputerClientFromWorker(createComputerWorker());
