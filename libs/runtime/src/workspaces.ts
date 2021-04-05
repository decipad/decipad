import { Observable } from 'rxjs';
import { Runtime } from './runtime'
import { Replica } from './replica'

class Workspaces {
  runtime: Runtime
  replica: Replica<Workspace[]>

  constructor(runtime: Runtime) {
    this.runtime = runtime
    const initialValue = [] as Workspace[]
    this.replica = new Replica('workspaces', runtime.actorId, initialValue)
  }

  list() : Observable<Workspace[]> {
    return this.replica
  }

  async create (workspace: Workspace): Promise<void> {
    this.replica.mutate((workspaces: Workspace[]) => {
      workspaces.push(workspace)
    })
    await this.replica.flush()
  }

  remove (workspaceId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.replica.mutate((workspaces: Workspace[]) => {
        const index = workspaces.findIndex((workspace) => workspace.id === workspaceId)
        if (index < 0) {
          return reject(new Error(`workspace with id ${workspaceId} not found`))
        }
        workspaces.splice(index, 1)
      })

      this.replica.flush().then(resolve).catch(reject)
    })
  }

  stop() {
    this.replica.stop()
  }
}

export { Workspaces }