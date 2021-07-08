declare namespace Sync {
  import { List, Doc, Change } from 'automerge';
  import { Node as SlateNode } from 'slate';
  type Node = SlateNode & { id: string; type: string };
  export { Node, List, Doc, Change };
}

/* Collab */

interface AsyncSubject<T> {
  error: Error | null;
  loading: boolean;
  data: T | null;
}

interface Mutation<T> {
  before: T | null;
  after: T | null;
}

interface TopicSubscriptionOperation {
  op: 'add' | 'remove';
  topic: string;
}

interface DocMetadata {
  createdLocally: boolean;
}

interface RemoteWebSocketOp {
  o: 's' | 'u' | 'c';
  t: string;
  c: Sync.Change[] | null;
  type?: string;
}

interface RemoteOp {
  op: 'subscribed' | 'unsubscribed' | 'changed';
  topic: string;
  changes: Sync.Change[] | null;
}
