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
import { createComputerWorker } from './worker/createComputerWorker';
import { remoteListenerHelper } from './utils/remoteListenerHelper';
import { createSubscriptionCentral } from './SubscriptionCentral';
import { encodeComputeDeltaRequest } from './encode/encodeComputeDeltaRequest';
import { encodeSubscriptionArgs } from './encode/encodeSubscriptionArgs';
import { decodeNotification } from './decode/decodeNotification';
import { nanoid } from 'nanoid';
import {
  Unknown,
  type AST,
  type AutocompleteName,
  type ExternalDataMap,
  type Result,
  type SerializedType,
  type Unit,
} from '@decipad/language-interfaces';
import type { Observable } from 'rxjs';
import { remotePlainSubject } from './utils/remotePlainSubject';
import type {
  TCommonSubjectName,
  TCommonTypedSubscriptionParams,
  TCommonSerializedSubject,
  TCommonSubject,
  TCommonSubscriptionParams,
} from './types/common';
import type { PlainSubjectPropName } from './types/plainSubjects';
import type { GetRemoteComputerOptions } from './types/misc';
import type { TSubscribeToRemote } from './types/SubscriptionCentral';
import { debug } from './debug';
import { decodeRootResult } from './decode/decodeRootResult';

const NO_ARGS_KEY_GEN = function noArgsKeyGen() {
  return '';
};

const unknownResult: ResultType = {
  type: { kind: 'anything' },
  value: Unknown,
};

const RemoteComputerClientSymbol = Symbol('RemoteComputerClient');

export const createRemoteComputerClientFromWorker = (
  workerWorker: Worker,
  onError: (error: Error) => unknown
) => {
  const worker = createWorkerClient<
    TCommonTypedSubscriptionParams<TCommonSubjectName>,
    TCommonSubject<TCommonSubjectName>,
    TCommonSerializedSubject<TCommonSubjectName>
  >(workerWorker, decodeNotification);
  const { context } = worker;

  const subscribeToRemote = async <
    TMethodName extends TCommonSubjectName,
    TArgs extends TCommonSubscriptionParams<TMethodName>,
    TSubject extends TCommonSubject<TMethodName>
  >(
    subjectName: TMethodName,
    args: TArgs,
    listener: (_args: TSubject) => unknown
  ) => {
    const unsubscribe = await worker.subscribe(
      {
        type: subjectName,
        params: await encodeSubscriptionArgs(subjectName, args),
      },
      (err, _, result) => {
        debug(`got result for ${subjectName}`, { err, result });
        if (err) {
          // eslint-disable-next-line no-console
          console.error('Error in remote computer client unsubscribe', err);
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

  const subscribeToRemoteStatic = async <
    TPropName extends PlainSubjectPropName,
    TSubject extends TCommonSubject<TPropName>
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
          // eslint-disable-next-line no-console
          console.error(
            'Error in remote computer client unsubscribe to static',
            err
          );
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
    subscribeToRemote as TSubscribeToRemote,
    subscribeToRemoteStatic
  );
  class RemoteComputerClient implements Computer {
    results: NotebookResultStream = remotePlainSubject(
      'results',
      subscriptionCentral,
      {
        blockResults: {},
        indexLabels: new Map(),
      } as NotebookResults
    );

    #latestProgram: Map<string, ProgramBlock> = new Map();

    getBlockIdResult(
      blockId: string
    ): Readonly<IdentifiedError | IdentifiedResult> | undefined {
      return this.results.value.blockResults[blockId];
    }
    async expressionResult(expression: AST.Expression): Promise<Result.Result> {
      return decodeRootResult(
        context,
        await this.#call('expressionResult', expression)
      );
    }
    getStatement(blockId: string): Promise<AST.Statement | undefined> {
      return this.#call('getStatement', { blockId });
    }
    getSymbolDefinedInBlock(blockId: string): string | undefined {
      return this.#latestProgram.get(blockId)?.definesVariable;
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
    getVarBlockId(varName: string): string | undefined {
      for (const block of this.#latestProgram.values()) {
        if (block.definesVariable === varName) {
          return block.id;
        }
      }
      return undefined;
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
    get latestExprRefToVarNameMap(): Map<string, string> {
      throw new Error('Not implemented');
    }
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

    #updateLatestProgram(req: ComputeDeltaRequest) {
      if (req.program) {
        if (req.program.upsert) {
          for (const block of req.program.upsert) {
            this.#latestProgram.set(block.id, block);
          }
        }
        if (req.program.remove) {
          for (const id of req.program.remove) {
            this.#latestProgram.delete(id);
          }
        }
      }
      if (req.extra) {
        if (req.extra.upsert) {
          for (const [, blocks] of req.extra.upsert) {
            for (const block of blocks) {
              this.#latestProgram.set(block.id, block);
            }
          }
        }
        if (req.extra.remove) {
          for (const id of req.extra.remove) {
            this.#latestProgram.delete(id);
          }
        }
      }
    }

    async pushComputeDelta(req: ComputeDeltaRequest): Promise<void> {
      this.#updateLatestProgram(req);
      return this.#call(
        'pushComputeDelta',
        await encodeComputeDeltaRequest(req)
      );
    }

    expressionResultFromText$(decilang: string): Observable<ResultType> {
      return subscriptionCentral.subscribeParametrizedSubject(
        'expressionResultFromText$',
        [decilang],
        unknownResult,
        ([code]: [string]) => code
      );
    }
    blockResultFromText$(decilang: string): Observable<ResultType> {
      return subscriptionCentral.subscribeParametrizedSubject(
        'blockResultFromText$',
        [decilang],
        unknownResult,
        ([code]: [string]) => code
      );
    }

    blockToMathML$(blockId: string) {
      return subscriptionCentral.subscribeParametrizedSubject(
        'blockToMathML$',
        [blockId],
        '',
        ([id]: [string]) => id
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
    // eslint-disable-next-line no-console
    console.error('Worker error', ev);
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
