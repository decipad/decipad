import { Observable } from 'rxjs';
import { map, filter } from 'rxjs/operators'
import { Runtime } from './runtime'
import { replica, Replica } from './replica'

class Pads {
  runtime: Runtime
  listReplicas: Record<string, Replica<Id[]>>
  padReplicas: Record<string, Replica<Pad | null>>

  constructor(runtime: Runtime) {
    this.runtime = runtime
    this.listReplicas = {}
    this.padReplicas = {}
  }

  listChildrenOf(workspaceId: Id, folderId: Id) : Observable<Pad[]> {
    if (!workspaceId) {
      throw new Error('need a workspace id')
    }
    return this._observableForPadList(workspaceId, folderId)
      .pipe((filter((pad) => pad !== null))) as Observable<Pad[]>
  }

  async create (pad: Pad) {
    const { workspaceId, folderId, id } = pad
    if (workspaceId === undefined || folderId === undefined || id === undefined) {
      throw new Error('pad needs a workspaceId, a folderId and an id')
    }

    const padReplica = this._replicaForPad(id)
    padReplica.mutate(() => pad)
    await padReplica.flush()

    const listReplica = this._replicaForList(workspaceId, folderId)
    listReplica.mutate((pads: Id[]) => {
      pads.push(id)
    })
    await listReplica.flush()
  }

  async update (padId: Id, padProps: Partial<Pad>) {
    const padReplica = this._replicaForPad(padId)
    padReplica.mutate((pad: Pad | null) => {
      if (pad === null) {
        throw new Error(`Could not find pad with id ${padId}`)
      }
      Object.assign(pad, padProps)
    })
    await padReplica.flush()
  }

  async remove (padId: Id) {
    const padReplica = this._replicaForPad(padId)
    const pad = padReplica.getValue()
    if (pad === null) {
      throw new Error(`Could not find pad with id ${padId}`)
    }
    await padReplica.remove()
    padReplica.stop()
    delete this.padReplicas[`pad:${padId}`]

    const padListReplica = this._replicaForList(pad.workspaceId, pad.folderId)
    padListReplica.mutate((padIds: Id[]) => {
      const index = padIds.findIndex((id) => id === padId)
      if (index < 0) {
        throw new Error(`pad with id ${padId} not found in folder ${pad.folderId}`)
      }
      padIds.splice(index, 1)
    })
    await padListReplica.flush()
  }

  stop() {
    for(const key in this.listReplicas) {
      this.listReplicas[key].stop()
      delete this.listReplicas[key]
    }
    for(const key in this.padReplicas) {
      this.padReplicas[key].stop()
      delete this.padReplicas[key]
    }
  }

  _replicaForList(workspaceId: Id, folderId: Id): Replica<Id[]> {
    const replicaKey = `${workspaceId}:${folderId}`
    let r = this.listReplicas[replicaKey]
    if (!r) {
      this.listReplicas[replicaKey] = r = replica(`pads:${replicaKey}`, this.runtime.actorId, [] as Id[])
    }
    return r
  }

  _observableForPadList(workspaceId: Id, folderId: Id): Observable<(Pad | null)[]> {
    return this._replicaForList(workspaceId, folderId)
      .observable.pipe(
        map((ids) => ids.map((padId) => this._getPadById(padId))))
  }

  _replicaForPad(padId: string): Replica<Pad | null> {
    const padKey = `pad:${padId}`
    let r = this.padReplicas[padKey]
    if (!r) {
      this.padReplicas[padKey] = r = replica<Pad | null>(`pad:${padKey}`, this.runtime.actorId, null)
    }

    return r
  }

  _getPadById(padId: Id) {
    const replica = this._replicaForPad(padId)
    const pad = replica.getValue()
    return pad
  }
}

export { Pads }
