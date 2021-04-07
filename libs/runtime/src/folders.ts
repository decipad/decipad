import { Observable } from 'rxjs';
import { Runtime } from './runtime'
import { replica, Replica } from './replica'

class Folders {
  runtime: Runtime
  replicas: Record<string, Replica<Folder[]>>

  constructor(runtime: Runtime) {
    this.runtime = runtime
    this.replicas = {}
  }

  listChildrenOf(workspaceId: string) : Observable<Folder[]> {
    if (!workspaceId) {
      throw new Error('need a workspace id')
    }
    return this._replicaForWorkspaceId(workspaceId).observable
  }

  async create (folder: Folder): Promise<void> {
    const workspaceId = folder.parentWorkspaceId
    if (!workspaceId) {
      throw new Error('folder needs a parentWorkspaceId')
    }
    const replica = this._replicaForWorkspaceId(workspaceId)
    replica.mutate((folders: Folder[]) => {
      folders.push(folder)
    })
    await replica.flush()
  }

  remove (workspaceId: string, folderId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const replica = this._replicaForWorkspaceId(workspaceId)
      replica.mutate((folders: Folder[]) => {
        const index = folders.findIndex((folder) => folder.id === folderId)
        if (index < 0) {
          return reject(new Error(`folder with id ${folderId} not found in workspace ${workspaceId}`))
        }
        folders.splice(index, 1)
      })

      replica.flush().then(resolve).catch(reject)
    })
  }

  stop() {
    for(const workspaceId in this.replicas) {
      this.replicas[workspaceId].delete()
      delete this.replicas[workspaceId]
    }
  }

  _replicaForWorkspaceId(workspaceId: string): Replica<Folder[]> {
    let r = this.replicas[workspaceId]
    if (!r) {
      r = replica(`folders:${workspaceId}`, this.runtime.actorId, [] as Folder[])
      this.replicas[workspaceId] = r
    }

    return r
  }
}

export { Folders }
