import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import type {
  Computer,
  ComputeDeltaRequest,
  BlockDependents,
} from '@decipad/computer-interfaces';
import { createComputerWorker } from './createComputerWorker';
import { remoteListenerHelper } from './remoteListenerHelper';
import { createSubscriptionCentral } from './SubscriptionCentral';
import type { ListenerHelper } from '@decipad/listener-helper';
import { transformClientNotification } from './transformClientNotification';
import type {
  ListenerMethodName,
  ListenerMethodParams,
  TMethodSubject,
  TSubscriptionParams,
} from './types';
import { encodeComputeDeltaRequest } from './codec/encodeComputeDeltaRequest';

const NO_ARGS_KEY_GEN = function noArgsKeyGen() {
  return '';
};

const RemoteComputerClientSymbol = Symbol('RemoteComputerClient');

export const createRemoteComputerClientFromWorker = (
  workerWorker: Worker,
  onError: (error: Error) => unknown
) => {
  const worker = createWorkerClient<
    TSubscriptionParams<ListenerMethodName>,
    TMethodSubject<ListenerMethodName>,
    TMethodSubject<ListenerMethodName>
  >(workerWorker, transformClientNotification);

  const subscribeToRemote = async <
    TMethodName extends ListenerMethodName,
    TArgs extends ListenerMethodParams<TMethodName>,
    TSubject extends TMethodSubject<TMethodName>
  >(
    subjectName: ListenerMethodName,
    args: TArgs,
    listener: (_args: TSubject) => unknown
  ) => {
    const unsubscribe = await worker.subscribe(
      { type: subjectName, params: args },
      (err, _, result) => {
        if (err) {
          onError(err);
        }
        if (result) {
          listener(result as TSubject);
        }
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
    type = RemoteComputerClientSymbol;
    result$: unknown;
    #call<T>(method: string, params: object) {
      return worker.call<T>(method, params);
    }

    async pushComputeDelta(req: ComputeDeltaRequest): Promise<void> {
      return this.#call(
        'pushComputeDelta',
        await encodeComputeDeltaRequest(req)
      );
    }

    blocksInUse$: ListenerHelper<string[], BlockDependents[]> =
      remoteListenerHelper(subscriptionCentral, 'blocksInUse$', [], (args) =>
        args.join(',')
      );

    results$ = remoteListenerHelper(
      subscriptionCentral,
      'results$',
      { blockResults: {}, indexLabels: new Map() },
      NO_ARGS_KEY_GEN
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

    terminate() {
      workerWorker.terminate();
    }
  }
  return new RemoteComputerClient();
};

export const createRemoteComputerClient = (
  onError: (err: Error) => unknown
): Computer => {
  const worker = createComputerWorker();
  worker.onerror = (ev: ErrorEvent) => {
    ev.preventDefault();
    onError(ev.error);
  };
  return createRemoteComputerClientFromWorker(
    worker,
    onError
  ) as unknown as Computer; // TODO: fixme
};

export const isRemoteComputerClient = (client: unknown) =>
  client != null &&
  typeof client === 'object' &&
  (client as { type: unknown }).type === RemoteComputerClientSymbol;
