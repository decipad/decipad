import type { Worker as NodeWorker } from 'node:worker_threads';
import {
  createWorkerClient,
  type TBaseNotificationParams,
} from '@decipad/remote-computer-worker/client';
import type {
  Computer,
  ComputeDeltaRequest,
  BlockDependents,
  NotebookResults,
} from '@decipad/computer-interfaces';
import { createComputerWorker } from './createComputerWorker';
import { remoteListenerHelper } from './remoteListenerHelper';
import { createSubscriptionCentral } from './SubscriptionCentral';
import type { ListenerHelper } from '@decipad/listener-helper';

export const createRemoteComputerClientFromWorker = async (
  workerWorker: Worker | NodeWorker,
  onError: (error: Error) => unknown
) => {
  const worker = createWorkerClient(workerWorker);
  const subscribeToRemote = async <
    TArgs extends unknown[],
    TSubject extends object
  >(
    subjectName: string,
    args: TArgs,
    listener: (_args: TBaseNotificationParams<TSubject>) => unknown
  ) => {
    const unsubscribe = await worker.subscribe(
      [subjectName, args],
      (err, result) => {
        if (err) {
          onError(err);
        }
        listener(result as TBaseNotificationParams<TSubject>);
      }
    );
    let closed = false;
    return {
      unsubscribe: () => {
        closed = true;
        unsubscribe();
      },
      get closed() {
        return closed;
      },
    };
  };
  const subscriptionCentral = createSubscriptionCentral(subscribeToRemote);
  class RemoteComputerClient
    implements Pick<Computer, 'pushComputeDelta' | 'blocksInUse$' | 'results$'>
  {
    result$: unknown;
    #call<T>(method: string, params: object) {
      return worker.call<T>(method, params);
    }

    pushComputeDelta(req: ComputeDeltaRequest): Promise<void> {
      return this.#call('pushComputeDelta', req);
    }

    blocksInUse$: ListenerHelper<string[], BlockDependents[]> =
      remoteListenerHelper(subscriptionCentral, 'blocksInUse$', [], (args) =>
        args.join(',')
      );

    results$: ListenerHelper<string[], NotebookResults> = remoteListenerHelper(
      subscriptionCentral,
      'results$',
      [],
      (args) => args.join(',')
    );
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

export const createRemoteComputerClient = (onError: (err: Error) => unknown) =>
  createRemoteComputerClientFromWorker(createComputerWorker(), onError);
