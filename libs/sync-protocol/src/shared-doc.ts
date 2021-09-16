import { Doc as YDoc } from 'yjs';
import awarenessProtocol from 'y-protocols/awareness';

export class WSSharedDoc extends YDoc {
  name: string;
  // Maps from conn to set of controlled user ids. Delete all user ids from awareness when this conn is closed
  conns: Map<Object, Set<number>>;
  awareness: awarenessProtocol.Awareness;
  constructor(name: string) {
    super();
    this.name = name;
    this.conns = new Map();
    this.awareness = new awarenessProtocol.Awareness(this);
    this.awareness.setLocalState(null);
  }
}
