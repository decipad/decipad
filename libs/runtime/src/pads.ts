import { Observable } from 'rxjs';
import { map, filter } from 'rxjs/operators';
import { List } from 'automerge';
import { Runtime } from './runtime';
import { replica, Replica } from './replica';
import { PadEditor } from './pad-editor';

class Pads {
  listReplicas: Record<string, Replica<Id[]>>;
  padReplicas: Record<string, Replica<Pad | null>>;

  constructor(public runtime: Runtime) {
    this.listReplicas = {};
    this.padReplicas = {};
  }

  listChildrenOf(
    workspaceId: Id,
    folderId: Id
  ): Observable<AsyncSubject<Pad[]>> {
    if (!workspaceId) {
      throw new Error('need a workspace id');
    }
    return this._observableForPadList(workspaceId, folderId).pipe(
      filter(({ data }) => data !== null)
    ) as Observable<AsyncSubject<Pad[]>>;
  }

  async create(pad: Pad) {
    const { workspaceId, folderId, id } = pad;
    if (
      workspaceId === undefined ||
      folderId === undefined ||
      id === undefined
    ) {
      throw new Error('pad needs a workspaceId, a folderId and an id');
    }

    const padReplica = this._replicaForPad(id);
    padReplica.mutate(() => pad);
    await padReplica.flush();

    const listReplica = this._replicaForList(workspaceId, folderId);
    listReplica.mutate((pads: Id[]) => {
      pads.push(id);
    });
    await listReplica.flush();
  }

  async update(padId: Id, padProps: Partial<Pad>, newPositionInNewFolder = 0) {
    const padReplica = this._replicaForPad(padId);
    const padBefore = padReplica.getValue();
    if (padBefore === null) {
      throw new Error(`Could not find pad with id ${padId}`);
    }
    padReplica.mutate((pad: Pad | null) => {
      if (pad === null) {
        throw new Error(`Could not find pad with id ${padId}`);
      }

      Object.assign(pad, padProps);
    });

    const targetWorkspaceId =
      padProps.workspaceId !== undefined
        ? padProps.workspaceId
        : padBefore.workspaceId;
    const targetFolderId =
      padProps.folderId !== undefined ? padProps.folderId : padBefore.folderId;
    if (
      targetWorkspaceId !== padBefore.workspaceId ||
      targetFolderId !== padBefore.folderId
    ) {
      // move pad to another folder
      const sourceListReplica = this._replicaForList(
        padBefore.workspaceId,
        padBefore.folderId
      );
      sourceListReplica.mutate((padIds: Id[]) => {
        const index = padIds.findIndex((id) => id === padId);
        if (index < 0) {
          throw new Error(
            `pad with id ${padId} not found in folder ${padBefore!.folderId}`
          );
        }
        padIds.splice(index, 1);
      });

      const targetListReplica = this._replicaForList(
        targetWorkspaceId,
        targetFolderId
      );
      targetListReplica.mutate((padIds: List<Id>) => {
        padIds!.insertAt!(newPositionInNewFolder, padId);
      });

      await targetListReplica.flush();
      await sourceListReplica.flush();
    }

    await padReplica.flush();
  }

  async move(
    padId: Id,
    targetWorkspaceId: Id,
    targetFolderId: Id,
    newPositionInNewFolder = 0
  ) {
    const newPadProps = {
      workspaceId: targetWorkspaceId,
      folderId: targetFolderId,
    };
    await this.update(padId, newPadProps, newPositionInNewFolder);
  }

  async remove(padId: Id) {
    const padReplica = this._replicaForPad(padId);
    const pad = padReplica.getValue();
    if (pad === null) {
      throw new Error(`Could not find pad with id ${padId}`);
    }
    await padReplica.remove();
    padReplica.stop();
    delete this.padReplicas[`pad:${padId}`];

    const padListReplica = this._replicaForList(pad.workspaceId, pad.folderId);
    padListReplica.mutate((padIds: Id[]) => {
      const index = padIds.findIndex((id) => id === padId);
      if (index < 0) {
        throw new Error(
          `pad with id ${padId} not found in folder ${pad.folderId}`
        );
      }
      padIds.splice(index, 1);
    });
    await padListReplica.flush();
  }

  stop() {
    for (const key in this.listReplicas) {
      this.listReplicas[key].stop();
      delete this.listReplicas[key];
    }
    for (const key in this.padReplicas) {
      this.padReplicas[key].stop();
      delete this.padReplicas[key];
    }
  }

  editor(padId: Id) {
    return new PadEditor(padId, this.runtime);
  }

  _replicaForList(workspaceId: Id, folderId: Id): Replica<Id[]> {
    const replicaKey = `${workspaceId}:${folderId}`;
    let r = this.listReplicas[replicaKey];
    if (!r) {
      this.listReplicas[replicaKey] = r = replica(
        `pads:${replicaKey}`,
        this.runtime.actorId,
        [] as Id[]
      );
    }
    return r;
  }

  _observableForPadList(
    workspaceId: Id,
    folderId: Id
  ): Observable<AsyncSubject<(Pad | null)[]>> {
    return this._replicaForList(workspaceId, folderId).observable.pipe(
      map(({ data: ids, ...s }) => ({
        ...s,
        data: ids === null ? null : ids.map((padId) => this._getPadById(padId)),
      }))
    );
  }

  _replicaForPad(padId: string): Replica<Pad | null> {
    const padKey = `pad:${padId}`;
    let r = this.padReplicas[padKey];
    if (!r) {
      this.padReplicas[padKey] = r = replica<Pad | null>(
        `pad:${padKey}`,
        this.runtime.actorId,
        null
      );
    }

    return r;
  }

  _getPadById(padId: Id) {
    const replica = this._replicaForPad(padId);
    const pad = replica.getValue();
    return pad;
  }
}

export { Pads };
