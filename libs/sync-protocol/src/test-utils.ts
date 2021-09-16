import { WSSharedDoc } from '.';
import { SendFunction } from './shared';

interface FakeUser {
  name: string;
  email: string;
}

export class Replica {
  id: string;
  doc: WSSharedDoc;
  constructor(id: string, name: string) {
    this.id = id;
    this.doc = new WSSharedDoc(name);
  }

  setLocalState(user: FakeUser) {
    this.doc.awareness.setLocalState(user);
  }

  set broadcast(broadcast: SendFunction) {
    this.doc.broadcast = broadcast;
  }
}
