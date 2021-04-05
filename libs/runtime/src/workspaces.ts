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

  async remove (workspaceId: string): Promise<void> {
    console.log('remove workspace with id', workspaceId)
  }

  stop() {
    this.replica.stop()
  }
}

export { Workspaces }