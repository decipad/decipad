import type {
  ColumnDesc,
  ComputeDeltaRequest,
  IdentifiedError,
  IdentifiedResult,
  NotebookResults,
  ProgramBlock,
} from '@decipad/computer-interfaces';
import type {
  AutocompleteName,
  SerializedType,
  Unit,
} from '@decipad/language-interfaces';

export type SerializedResult = {
  type: ArrayBuffer;
  value: ArrayBuffer;
};
export type SerializedIdentifiedResult = Omit<IdentifiedResult, 'result'> & {
  result: SerializedResult;
};

export type SerializedBlockResult =
  | IdentifiedError
  | SerializedIdentifiedResult;

export type SerializedComputeDeltaRequest = Omit<
  ComputeDeltaRequest,
  'external'
> & {
  external?: Omit<ComputeDeltaRequest['external'], 'upsert'> & {
    upsert?: Map<string, ArrayBuffer>;
  };
};

export type SerializedNotebookResults = Omit<
  NotebookResults,
  'blockResults'
> & {
  subscriptionId?: string;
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
  subscriptionId?: string;
  names: SerializedAutocompleteName[];
};

export type SerializedProgramBlock = {
  subscriptionId: string;
  programBlock?: ProgramBlock; // IdentifiedBlock.block contains a dehydrated AST
};

export type SerializedUnit = Omit<Unit, 'exp' | 'multiplier' | 'aliasFor'> & {
  exp: ArrayBuffer;
  multiplier: ArrayBuffer;
  aliasFor?: SerializedUnit[];
};

export type SerializedSerializedType = Omit<SerializedType, 'unit'> & {
  unit?: SerializedUnit[] | null;
};
