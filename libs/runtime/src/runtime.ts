import { Observable, BehaviorSubject } from 'rxjs';
import { ApolloClient, NormalizedCacheObject } from '@apollo/client';
import { Workspaces } from './workspaces';
import { Pads } from './pads';
import { Sync } from './sync';
import { createGraphqlClient } from './graphql-client';

interface WorkspacePads {
  pads: Pads;
}

class Runtime {
  sync = new Sync();
  workspaces = new Workspaces(this);
  sessionSubject = new BehaviorSubject<Session | null>(null);
  workspaceById = new Map<Id, WorkspacePads>();

  constructor(public userId: string, public actorId: string) {}

  workspace(workspaceId: Id): WorkspacePads {
    let ws = this.workspaceById.get(workspaceId);
    if (ws === undefined) {
      ws = {
        pads: new Pads(this, workspaceId),
      };
      this.workspaceById.set(workspaceId, ws);
    }
    return ws;
  }

  setSession(session: Session) {
    this.sessionSubject.next(session);
  }

  getSession(): Observable<Session | null> {
    return this.sessionSubject;
  }

  getSessionValue(): Session | null {
    return this.sessionSubject.getValue();
  }

  graphqlClient(): ApolloClient<NormalizedCacheObject> {
    return createGraphqlClient({
      url: process.env.NEXT_PUBLIC_DECI_WS_URL || 'ws://localhost:3333/ws',
    });
  }

  stop() {
    this.sync.stop();
    this.sessionSubject.next(null);
    this.sessionSubject.complete();
    this.workspaces.stop();
    for (const ws of this.workspaceById.values()) {
      ws.pads.stop();
      this.workspaceById.clear();
    }
  }
}

export { Runtime };
