import { Array as YArray, Doc as YDoc, Map as YMap } from 'yjs';

/* Sync (Y.js) */

export type SharedType = YArray<SyncNode>;
export type SyncElement = YMap<any>;
export type SyncNode = SharedType | SyncElement;
type TransactUserFunction = (doc: SharedType) => Promise<void>;
export interface SyncDoc {
  get(): SharedType;
  transact: (fn: TransactUserFunction) => Promise<void>;
}

/* Slate */

interface IdentifiableOperation {
  isRemote?: boolean;
  id?: string;
}

export type ExtendedSlateInsertNodeOperation =
  import('slate').InsertNodeOperation & IdentifiableOperation;
export type ExtendedSlateInsertTextOperation =
  import('slate').InsertTextOperation & IdentifiableOperation;
export type ExtendedSlateMergeNodeOperation =
  import('slate').MergeNodeOperation & IdentifiableOperation;
export type ExtendedSlateMoveNodeOperation = import('slate').MoveNodeOperation &
  IdentifiableOperation;
export type ExtendedSlateRemoveNodeOperation =
  import('slate').RemoveNodeOperation & IdentifiableOperation;
export type ExtendedSlateRemoveTextOperation =
  import('slate').RemoveTextOperation & IdentifiableOperation;
export type ExtendedSlateSetNodeOperation /* prettier gib line pls kthx */ =
  import('slate').SetNodeOperation & IdentifiableOperation;
export type ExtendedSlateSplitNodeOperation =
  import('slate').SplitNodeOperation & IdentifiableOperation;

export type ExtendedSlateOperation =
  | ExtendedSlateInsertNodeOperation
  | ExtendedSlateInsertTextOperation
  | ExtendedSlateMergeNodeOperation
  | ExtendedSlateMoveNodeOperation
  | ExtendedSlateRemoveNodeOperation
  | ExtendedSlateRemoveTextOperation
  | ExtendedSlateSetNodeOperation
  | ExtendedSlateSplitNodeOperation;
