import type {
  ColumnDesc,
  ComputeDeltaRequest,
  Computer,
  IdentifiedError,
  IdentifiedResult,
  NotebookResults,
  Program,
} from '@decipad/computer-interfaces';
import type {
  RemoteValueStore,
  ClientWorkerContext,
} from '@decipad/remote-computer-worker/client';
import type { PromiseOrType } from '@decipad/utils';
import type { BehaviorSubject, Subject, SubscriptionLike } from 'rxjs';
import type { AutocompleteName } from '.';

export type ListenerMethodName =
  | 'blocksInUse$'
  | 'explainDimensions$'
  | 'getAllColumns$'
  | 'getBlockIdAndColumnId$'
  | 'getColumnNameDefinedInBlock$'
  | 'getBlockIdResult$'
  | 'getSymbolOrTableDotColumn$'
  | 'getParseableTypeInBlock$'
  | 'getSymbolDefinedInBlock$'
  | 'getSetOfNamesDefined$'
  | 'getVarResult$'
  | 'getVarBlockId$'
  | 'getNamesDefined$'
  | 'results$';

export type RemoteSubjectPropName = 'results';

export type RemoteParametrizedSubjectMethodName = 'blockToMathML$';

export type ListenerMethodParams<TMethodName extends ListenerMethodName> =
  Parameters<Computer[TMethodName]['observe']>;

export type TMethodSubject<TMethodName extends ListenerMethodName> = ReturnType<
  Computer[TMethodName]['get']
>;
export type Subjected<T> = T extends Subject<infer U> ? U : never;

export type TParametrizedSubject<
  TMethodName extends RemoteParametrizedSubjectMethodName
> = Subjected<ReturnType<Computer[TMethodName]>>;

export type TListener<
  TMethodName extends ListenerMethodName,
  TSubj extends TMethodSubject<TMethodName>
> = (notification: TSubj) => unknown;

export type SerializedResult = {
  type: ArrayBuffer;
  value: ArrayBuffer;
};

export type TPropSubject<TPropName extends RemoteSubjectPropName> = Subjected<
  Computer[TPropName]
>;

export type TPropListener<
  TPropName extends RemoteSubjectPropName,
  TSubj extends TPropSubject<TPropName>
> = (notification: TSubj) => unknown;

export type TPropSubscriptionParams<TPropName extends RemoteSubjectPropName> = {
  type: TPropName;
  params: [];
};

export type SerializedSubscriptionParams<
  TMethodName extends ListenerMethodName
> = TMethodName extends 'results$'
  ? [SerializedResult]
  : ListenerMethodParams<TMethodName>;

export type TSubscriptionParams<TMethodName extends ListenerMethodName> = {
  type: TMethodName;
  params: SerializedSubscriptionParams<TMethodName>;
};

export type SubscribeToRemote = <
  TMethodName extends ListenerMethodName,
  TSubsParams extends ListenerMethodParams<TMethodName>,
  TSubj extends TMethodSubject<TMethodName>
>(
  subjectName: TMethodName,
  args: TSubsParams,
  listener: (data: TSubj) => unknown
) => Promise<SubscriptionLike>;

export type SubscribeToRemoteStatic = <
  TPropName extends RemoteSubjectPropName,
  TSubj extends TPropSubject<TPropName>
>(
  subjectName: TPropName,
  listener: (data: TSubj) => unknown
) => Promise<SubscriptionLike>;

export interface SubscriptionCentral {
  subscribe<
    TMethodName extends ListenerMethodName,
    TArgs extends ListenerMethodParams<TMethodName>,
    TSubj extends TMethodSubject<TMethodName>
  >(
    subjectName: TMethodName,
    defaultValue: TSubj,
    args: TArgs,
    listener: TListener<TMethodName, TSubj>,
    getArgsKey: (_args: TArgs) => string
  ): Promise<SubscriptionLike>;

  subscribeParametrizedSubject<
    TMethodName extends RemoteParametrizedSubjectMethodName,
    TArgs extends Parameters<Computer[TMethodName]>
  >(
    subjectName: TMethodName,
    args: TArgs
  ): BehaviorSubject<TParametrizedSubject<TMethodName>>;

  subscribeStatic<
    TPropName extends RemoteSubjectPropName,
    TSubj extends TPropSubject<TPropName>
  >(
    subjectName: TPropName,
    defaultValue: TSubj,
    listener: TPropListener<TPropName, TSubj>
  ): Promise<SubscriptionLike>;
}

export type RemoteComputerClient = Computer & {
  terminate(): void;
};

/* Encoded Types */

export type SerializedComputeDeltaRequest = Omit<
  ComputeDeltaRequest,
  'external'
> & {
  external?: Omit<ComputeDeltaRequest['external'], 'upsert'> & {
    upsert?: Map<string, ArrayBuffer>;
  };
};

export type SerializedIdentifiedResult = Omit<IdentifiedResult, 'result'> & {
  result: SerializedResult;
};

export type SerializedBlockResult =
  | IdentifiedError
  | SerializedIdentifiedResult;

export type SerializedNotebookResults = Omit<
  NotebookResults,
  'blockResults'
> & {
  subscriptionId: string;
  blockResults: {
    readonly [blockId: string]: SerializedBlockResult;
  };
};

export type SerializedColumnDesc = Omit<ColumnDesc, 'result' | 'blockType'> & {
  result: SerializedResult;
  blockType: ArrayBuffer;
};

export type SerializedColumnDescArray = {
  subscriptionId: string;
  columnDescs: SerializedColumnDesc[];
};

export type SerializedRootBlockResult = {
  subscriptionId: string;
  blockResult?: SerializedBlockResult;
};

export type SerializedAutocompleteName = Omit<AutocompleteName, 'type'> & {
  type: ArrayBuffer;
};

export type SerializedAutocompleteNames = {
  subscriptionId: string;
  names: SerializedAutocompleteName[];
};

export type SerializedSubject<
  TMethodName extends ListenerMethodName | RemoteSubjectPropName
> = TMethodName extends ListenerMethodName
  ? TMethodName extends 'results$'
    ? SerializedNotebookResults
    : TMethodName extends 'getAllColumns$'
    ? SerializedColumnDescArray
    : TMethodName extends 'getBlockIdResult$' | 'getVarResult$'
    ? SerializedRootBlockResult
    : TMethodName extends 'getNamesDefined$'
    ? SerializedAutocompleteNames
    : TMethodSubject<TMethodName>
  : TMethodName extends RemoteSubjectPropName
  ? TPropSubject<TMethodName>
  : never;

export type SubjectEncoder<key extends ListenerMethodName> = (
  value: TMethodSubject<key>,
  store: RemoteValueStore,
  subscriptionId: string
) => PromiseOrType<SerializedSubject<key>>;

export type SubjectEncoders = {
  [key in ListenerMethodName]: SubjectEncoder<key>;
};

export type SubjectDecoder<
  key extends ListenerMethodName | RemoteSubjectPropName
> = (
  ctx: ClientWorkerContext,
  value: SerializedSubject<key>
) => PromiseOrType<
  key extends ListenerMethodName
    ? TMethodSubject<key>
    : key extends RemoteSubjectPropName
    ? TPropSubject<key>
    : never
>;

export type SubjectDecoders = {
  [key in ListenerMethodName | RemoteSubjectPropName]: SubjectDecoder<key>;
};

export interface GetRemoteComputerOptions {
  onError?: (error: Error) => void;
  initialProgram?: Program;
}
