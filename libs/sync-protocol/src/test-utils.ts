import { WSSharedDoc } from '.';
import { BroadcastFunction } from './shared';

interface FakeUser {
  name: string;
  email: string;
}

export class Replica {
  id: string;
  doc: WSSharedDoc;
  constructor(id: string, name: string) {
    this.id = id;
    this.doc = new WSSharedDoc(name, id);
  }

  setLocalState(user: FakeUser) {
    this.doc.awareness.setLocalState(user);
  }

  set broadcast(broadcast: BroadcastFunction) {
    this.doc.broadcast = broadcast;
  }
}
