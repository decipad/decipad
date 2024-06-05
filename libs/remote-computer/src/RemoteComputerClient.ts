import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import type {
  Computer,
  ComputeDeltaRequest,
  IdentifiedError,
  IdentifiedResult,
  NotebookResults,
  ProgramBlock,
  ResultType,
  NotebookResultStream,
} from '@decipad/computer-interfaces';
import { createComputerWorker } from './createComputerWorker';
import { remoteListenerHelper } from './utils/remoteListenerHelper';
import { createSubscriptionCentral } from './SubscriptionCentral';
import type {
  ListenerMethodName,
  ListenerMethodParams,
  TMethodSubject,
  TSubscriptionParams,
  GetRemoteComputerOptions,
  SerializedSubject,
  RemoteSubjectPropName,
  TPropSubscriptionParams,
  TPropSubject,
  SubscribeToRemote,
  SubscribeToRemoteStatic,
} from './types';
import { encodeComputeDeltaRequest } from './encode/encodeComputeDeltaRequest';
import { encodeSubscriptionArgs } from './encode/encodeSubscriptionArgs';
import { decodeNotification } from './decode/decodeNotification';
import { nanoid } from 'nanoid';
import type {
  AST,
  AutocompleteName,
  ExternalDataMap,
  Result,
  SerializedType,
  Unit,
} from '@decipad/language-interfaces';
import type { Observable } from 'rxjs';
import { remoteSubject } from './utils/remoteSubject';

const NO_ARGS_KEY_GEN = function noArgsKeyGen() {
  return '';
};

const RemoteComputerClientSymbol = Symbol('RemoteComputerClient');

export const createRemoteComputerClientFromWorker = (
  workerWorker: Worker,
  onError: (error: Error) => unknown
) => {
  const worker = createWorkerClient<
    | TSubscriptionParams<ListenerMethodName>
    | TPropSubscriptionParams<RemoteSubjectPropName>,
    TMethodSubject<ListenerMethodName> | TPropSubject<RemoteSubjectPropName>,
    SerializedSubject<ListenerMethodName | RemoteSubjectPropName>
  >(workerWorker, decodeNotification);

  const subscribeToRemote: SubscribeToRemote = async <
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

  const subscribeToRemoteStatic: SubscribeToRemoteStatic = async <
    TPropName extends RemoteSubjectPropName,
    TSubject extends TPropSubject<TPropName>
  >(
    subjectName: TPropName,
    listener: (_args: TSubject) => unknown
  ) => {
    const unsubscribe = await worker.subscribe(
      {
        type: subjectName,
        params: [],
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

  const subscriptionCentral = createSubscriptionCentral(
    subscribeToRemote,
    subscribeToRemoteStatic
  );
  class RemoteComputerClient implements Computer {
    results: NotebookResultStream = remoteSubject(
      'results',
      subscriptionCentral,
      {
        blockResults: {},
        indexLabels: new Map(),
      } as NotebookResults
    );

    getBlockIdResult(
      blockId: string
    ): Readonly<IdentifiedError | IdentifiedResult> | undefined {
      return this.results.value.blockResults[blockId];
    }
    expressionResult(expression: AST.Expression): Promise<Result.Result> {
      return this.#call('expressionResult', { expression });
    }
    getStatement(blockId: string): Promise<AST.Statement | undefined> {
      return this.#call('getStatement', { blockId });
    }
    getSymbolDefinedInBlock(blockId: string): Promise<string | undefined> {
      return this.#call('getSymbolDefinedInBlock', { blockId });
    }
    variableExists(
      name: string,
      inBlockIds?: string[] | undefined
    ): Promise<boolean> {
      return this.#call('variableExists', { name, inBlockIds });
    }
    getAvailableIdentifier(
      prefix: string,
      start?: number | undefined,
      attemptNumberless?: boolean | undefined
    ): Promise<string> {
      return this.#call('getAvailableIdentifier', {
        prefix,
        start,
        attemptNumberless,
      });
    }
    getVarBlockId(varName: string): Promise<string | undefined> {
      return this.#call('getVarBlockId', { varName });
    }
    expressionType(expression: AST.Expression): Promise<SerializedType> {
      return this.#call('expressionType', { expression });
    }
    pushExternalDataUpdate(values: [string, Result.Result][]): Promise<void> {
      return this.pushComputeDelta({ external: { upsert: new Map(values) } });
    }
    pushExternalDataDelete(keys: string[]): Promise<void> {
      return this.pushComputeDelta({ external: { remove: keys } });
    }
    pushExtraProgramBlocks(id: string, blocks: ProgramBlock[]): Promise<void> {
      return this.pushComputeDelta({
        extra: { upsert: new Map([[id, blocks]]) },
      });
    }
    pushExtraProgramBlocksDelete(ids: string[]): Promise<void> {
      return this.pushComputeDelta({ extra: { remove: ids } });
    }
    getNamesDefined(
      inBlockId?: string | undefined
    ): Promise<AutocompleteName[]> {
      return this.#call('getNamesDefined', { inBlockId });
    }
    computeDeltaRequest(
      req: ComputeDeltaRequest
    ): Promise<NotebookResults | null> {
      return this.#call('computeDeltaRequest', req);
    }
    getUnitFromText(text: string): Promise<Unit[] | null> {
      return this.#call('getUnitFromText', { text });
    }
    flush(): Promise<void> {
      return this.#call('flush', {});
    }
    latestExprRefToVarNameMap: Map<string, string>;
    getExternalData(): Promise<ExternalDataMap> {
      return this.#call('getExternalData', {});
    }
    getExtraProgramBlocks(): Promise<Map<string, ProgramBlock[]>> {
      return this.#call('getExtraProgramBlocks', {});
    }

    // ----------------------- //

    type = RemoteComputerClientSymbol;
    #call<T>(method: string, params: object) {
      return worker.call<T>(method, params);
    }

    async pushComputeDelta(req: ComputeDeltaRequest): Promise<void> {
      return this.#call(
        'pushComputeDelta',
        await encodeComputeDeltaRequest(req)
      );
    }

    expressionResultFromText$(decilang: string): Observable<ResultType> {
      throw new Error('Method not implemented.');
    }
    blockResultFromText$(decilang: string): Observable<ResultType> {
      throw new Error('Method not implemented.');
    }

    blockToMathML$ = remoteListenerHelper(
      'blockToMathML$',
      subscriptionCentral,
      '',
      ([blockId]) => blockId
    );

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
