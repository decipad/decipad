import { Observable } from 'rxjs';
import { createReplica, Replica } from './replica';

export class List {
  replica: Replica<Id[]>;

  constructor(public runtime: Runtime, name: string) {
    const initialValue = [] as Id[];
    this.replica = createReplica(name, runtime.actorId, initialValue);
  }

  list(): Observable<AsyncSubject<Id[]>> {
    return this.replica.observable;
  }

  async insertAt(index: number, id: Id) {
    this.replica.mutate((ids: Sync.List<Id>) => {
      ids!.insertAt!(index, id);
    });
    await this.replica.flush();
  }

  async remove(workspaceId: Id): Promise<void> {
    this.replica.mutate((workspaces: Workspace[]) => {
      const index = workspaces.findIndex(
        (workspace) => workspace.id === workspaceId
      );
      if (index < 0) {
        throw new Error(`workspace with id ${workspaceId} not found`)
      }
      workspaces.splice(index, 1);
    });

    await this.replica.flush()
  }

  stop() {
    this.replica.stop();
  }
}