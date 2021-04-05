import { Observable, BehaviorSubject } from 'rxjs'
import { Workspaces } from './workspaces'
import { Folders } from './folders'

class Runtime {
  actorId: string
  workspaces = new Workspaces(this)
  folders = new Folders(this)
  sessionSubject = new BehaviorSubject<Session | null>(null)

  constructor(actorId: string) {
    this.actorId = actorId
  }

  setSession(session: Session) {
    this.sessionSubject.next(session)
  }

  getSession(): Observable<Session | null> {
    return this.sessionSubject
  }

  stop() {
    this.sessionSubject.complete()
    this.workspaces.stop()
  }
}

export { Runtime }
