import type { Program } from '@decipad/computer-interfaces';
import type {
  RemoteValueStore,
  ClientWorkerContext,
} from '@decipad/remote-computer-worker/client';
import type { PromiseOrType } from '@decipad/utils';
import type { SerializedResult } from './serializedTypes';

/* Encoded Types */

export type SerializedSubject<
  TMethodName extends
    | ListenerMethodName
    | RemoteSubjectPropName
    | RemoteParametrizedSubjectMethodName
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
  : TMethodName extends RemoteParametrizedSubjectMethodName
  ? TMethodName extends 'expressionResultFromText$'
    ? SerializedResult
    : TParametrizedSubject<TMethodName>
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
  key extends
    | ListenerMethodName
    | RemoteSubjectPropName
    | RemoteParametrizedSubjectMethodName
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
  [key in
    | ListenerMethodName
    | RemoteSubjectPropName
    | RemoteParametrizedSubjectMethodName]: SubjectDecoder<key>;
};

export interface GetRemoteComputerOptions {
  onError?: (error: Error) => void;
  initialProgram?: Program;
}
