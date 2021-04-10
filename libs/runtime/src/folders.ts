import { Observable } from 'rxjs';
import { Runtime } from './runtime';
import { replica, Replica } from './replica';
import { List } from 'automerge';
import { clone } from './utils/clone';

class Folders {
  runtime: Runtime;
  replicas: Map<string, Replica<Folder[]>>;

  constructor(runtime: Runtime) {
    this.runtime = runtime;
    this.replicas = new Map();
  }

  listChildrenOf(workspaceId: Id): Observable<AsyncSubject<Folder[]>> {
    if (!workspaceId) {
      throw new Error('need a workspace id');
    }
    return this._replicaForWorkspaceId(workspaceId).observable;
  }

  async create(folder: Folder): Promise<void> {
    const workspaceId = folder.workspaceId;
    if (!workspaceId) {
      throw new Error('folder needs a workspaceId');
    }
    const replica = this._replicaForWorkspaceId(workspaceId);
    replica.mutate((folders: Folder[]) => {
      folders.push(folder);
    });
    await replica.flush();
  }

  async remove(workspaceId: Id, folderId: Id): Promise<void> {
    const replica = this._replicaForWorkspaceId(workspaceId);
    replica.mutate((folders: Folder[]) => {
      const index = folders.findIndex((folder) => folder.id === folderId);
      if (index < 0) {
        throw new Error(
          `folder with id ${folderId} not found in workspace ${workspaceId}`
        );
      }
      folders.splice(index, 1);
    });

    await replica.flush();
  }

  async update(
    workspaceId: Id,
    folderId: Id,
    folder: Partial<Folder>,
    moveToPosition = 0
  ): Promise<void> {
    const replica = this._replicaForWorkspaceId(workspaceId);
    let moveFolder: Folder | undefined;

    replica.mutate((folders: Folder[]) => {
      const index = folders.findIndex((folder) => folder.id === folderId);
      if (index < 0) {
        throw new Error(
          `folder with id ${folderId} not found in workspace ${workspaceId}`
        );
      }
      const oldFolder = folders[index];
      const willMoveFolder =
        folder.workspaceId !== undefined &&
        folder.workspaceId !== oldFolder.workspaceId;
      Object.assign(oldFolder, folder);

      if (willMoveFolder) {
        moveFolder = clone(oldFolder);
        folders.splice(index, 1);
      }
    });

    if (moveFolder !== undefined) {
      const destinationWorkspaceReplica = this._replicaForWorkspaceId(
        moveFolder.workspaceId
      );
      destinationWorkspaceReplica.mutate((folders: List<Folder>) => {
        folders!.insertAt!(moveToPosition, moveFolder!);
      });

      await destinationWorkspaceReplica.flush();
    }

    await replica.flush();
  }

  async move(
    sourceWorkspaceId: Id,
    folderId: Id,
    targetWorkspaceId: Id,
    insertAtPos = 0
  ) {
    const originReplica = this._replicaForWorkspaceId(sourceWorkspaceId);
    let folder: Folder | undefined;
    originReplica.mutate((folders: Folder[]) => {
      const index = folders.findIndex((folder) => folder.id === folderId);
      if (index < 0) {
        throw new Error(
          `folder with id ${folderId} not found in workspace ${sourceWorkspaceId}`
        );
      }
      folder = folders.splice(index, 1)[0];
    });

    if (folder === undefined) {
      throw new Error('folder is undefined');
    }

    folder = clone(folder);

    folder.workspaceId = targetWorkspaceId;

    const targetReplica = this._replicaForWorkspaceId(targetWorkspaceId);
    targetReplica.mutate((folders: List<Folder>) => {
      folders!.insertAt!(insertAtPos, folder as Folder);
    });

    await targetReplica.flush();
    await originReplica.flush();
  }

  stop() {
    for (const workspaceId in this.replicas.keys()) {
      this.replicas.delete(workspaceId);
    }
  }

  _replicaForWorkspaceId(workspaceId: Id): Replica<Folder[]> {
    let r = this.replicas.get(workspaceId);
    if (!r) {
      r = replica(
        `folders:${workspaceId}`,
        this.runtime.actorId,
        [] as Folder[]
      );
      this.replicas.set(workspaceId, r);
    }

    return r;
  }
}

export { Folders };
