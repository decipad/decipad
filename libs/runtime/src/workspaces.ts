import { Observable } from 'rxjs';

class Workspaces {
  list() : Observable<Workspace[]> {
    return new Observable((subscriber) => {
      subscriber.complete()
    })
  }

  async create (workspace: Workspace): Promise<void> {
    console.log('create workspace', workspace)
  }

  async remove (workspaceId: string): Promise<void> {
    console.log('remove workspace with id', workspaceId)
  }
}

export { Workspaces }