import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import type {
  Computer,
  ComputeDeltaRequest,
} from '@decipad/computer-interfaces';
import { createComputerWorker } from './createComputerWorker';
import { remoteListenerHelper } from './remoteListenerHelper';
import { createSubscriptionCentral } from './SubscriptionCentral';
import type {
  ListenerMethodName,
  ListenerMethodParams,
  TMethodSubject,
  TSubscriptionParams,
  GetRemoteComputerOptions,
  SerializedSubject,
} from './types';
import { encodeComputeDeltaRequest } from './encode/encodeComputeDeltaRequest';
import { encodeSubscriptionArgs } from './encode/encodeSubscriptionArgs';
import { decodeNotification } from './decode/decodeNotification';
import { nanoid } from 'nanoid';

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
    SerializedSubject<ListenerMethodName>
  >(workerWorker, decodeNotification);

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
      {
        type: subjectName,
        params: await encodeSubscriptionArgs(subjectName, args),
      },
      (err, _, result) => {
        // console.log(`client: got result for ${subjectName}`, { err, result });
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
    implements
      Pick<
        Computer,
        | 'pushComputeDelta'
        | 'blocksInUse$'
        | 'results$'
        | 'getAllColumns$'
        | 'getBlockIdResult$'
        | 'getVarResult$'
        | 'getVarBlockId$'
        | 'getNamesDefined$'
        | 'getSymbolDefinedInBlock$'
        | 'getColumnNameDefinedInBlock$'
        | 'getSymbolOrTableDotColumn$'
        | 'getBlockIdAndColumnId$'
        | 'getSetOfNamesDefined$'
        | 'getParseableTypeInBlock$'
      >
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

    blocksInUse$ = remoteListenerHelper(
      'blocksInUse$',
      subscriptionCentral,
      [],
      (args) => args.join(',')
    );

    results$ = remoteListenerHelper(
      'results$',
      subscriptionCentral,
      { blockResults: {}, indexLabels: new Map() },
      NO_ARGS_KEY_GEN
    );

    getAllColumns$ = remoteListenerHelper(
      'getAllColumns$',
      subscriptionCentral,
      [],
      ([filterForBlockId]) => filterForBlockId ?? ''
    );

    getBlockIdResult$ = remoteListenerHelper(
      'getBlockIdResult$',
      subscriptionCentral,
      undefined,
      ([blockId]) => blockId ?? ''
    );

    getVarResult$ = remoteListenerHelper(
      'getVarResult$',
      subscriptionCentral,
      undefined,
      ([varName]) => varName
    );

    getVarBlockId$ = remoteListenerHelper(
      'getVarBlockId$',
      subscriptionCentral,
      undefined,
      ([varName]) => varName
    );

    getNamesDefined$ = remoteListenerHelper(
      'getNamesDefined$',
      subscriptionCentral,
      [],
      ([inBlockId]) => inBlockId ?? ''
    );

    getSymbolDefinedInBlock$ =
      remoteListenerHelper(
        'getSymbolDefinedInBlock$',
        subscriptionCentral,
        undefined,
        ([blockId]) => blockId
      ) ?? '';

    getColumnNameDefinedInBlock$ = remoteListenerHelper(
      'getColumnNameDefinedInBlock$',
      subscriptionCentral,
      undefined,
      ([blockId]) => blockId ?? ''
    );

    getSymbolOrTableDotColumn$ = remoteListenerHelper(
      'getSymbolOrTableDotColumn$',
      subscriptionCentral,
      undefined,
      ([blockId, columnId]) => `${blockId},${columnId}`
    );

    getBlockIdAndColumnId$ = remoteListenerHelper(
      'getBlockIdAndColumnId$',
      subscriptionCentral,
      undefined,
      ([blockId]) => blockId ?? ''
    );

    getSetOfNamesDefined$ = remoteListenerHelper(
      'getSetOfNamesDefined$',
      subscriptionCentral,
      new Set<string>(),
      NO_ARGS_KEY_GEN
    );

    getParseableTypeInBlock$ = remoteListenerHelper(
      'getParseableTypeInBlock$',
      subscriptionCentral,
      undefined,
      ([blockId]) => blockId ?? ''
    );

    explainDimensions$ = remoteListenerHelper(
      'explainDimensions$',
      subscriptionCentral,
      undefined,
      () => nanoid()
    );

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

const defaultOnError = (err: Error) => {
  // eslint-disable-next-line no-console
  console.error('Error caught in remote computer client', err);
};

export const getRemoteComputer = ({
  onError,
  initialProgram,
}: GetRemoteComputerOptions = {}) => {
  const computer = createRemoteComputerClient(onError ?? defaultOnError);
  if (initialProgram) {
    computer.pushComputeDelta({ program: { upsert: initialProgram } });
  }
  return computer;
};

export const isRemoteComputerClient = (client: unknown) =>
  client != null &&
  typeof client === 'object' &&
  (client as { type: unknown }).type === RemoteComputerClientSymbol;
