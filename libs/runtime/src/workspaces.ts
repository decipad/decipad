import { Observable } from 'rxjs';
import { Runtime } from './runtime';
import { replica, Replica } from './replica';

class Workspaces {
  runtime: Runtime;
  replica: Replica<Workspace[]>;

  constructor(runtime: Runtime) {
    this.runtime = runtime;
    const initialValue = [] as Workspace[];
    this.replica = replica('workspaces', runtime.actorId, initialValue);
  }

  list(): Observable<AsyncSubject<Workspace[]>> {
    return this.replica.observable;
  }

  async create(workspace: Workspace) {
    this.replica.mutate((workspaces: Workspace[]) => {
      workspaces.push(workspace);
    });
    await this.replica.flush();
  }

  async update(workspaceId: Id, workspace: Partial<Workspace>) {
    this.replica.mutate((workspaces: Workspace[]) => {
      const index = workspaces.findIndex(
        (workspace) => workspace.id === workspaceId
      );
      if (index < 0) {
        throw new Error(`workspace with id ${workspaceId} not found`);
      }
      Object.assign(workspaces[index], workspace);
    });
    await this.replica.flush();
  }

  remove(workspaceId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.replica.mutate((workspaces: Workspace[]) => {
        const index = workspaces.findIndex(
          (workspace) => workspace.id === workspaceId
        );
        if (index < 0) {
          return reject(
            new Error(`workspace with id ${workspaceId} not found`)
          );
        }
        workspaces.splice(index, 1);
      });

      this.replica.flush().then(resolve).catch(reject);
    });
  }

  stop() {
    this.replica.stop();
  }
}

export { Workspaces };
