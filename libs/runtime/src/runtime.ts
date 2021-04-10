import { Observable, BehaviorSubject } from 'rxjs'
import { Workspaces } from './workspaces'
import { Pads } from './pads'

class Runtime {
  workspaces = new Workspaces(this)
  pads = new Pads(this)
  sessionSubject = new BehaviorSubject<Session | null>(null)

  constructor(public actorId: string) {
  }

  setSession(session: Session) {
    this.sessionSubject.next(session)
  }

  getSession(): Observable<Session | null> {
    return this.sessionSubject
  }

  stop() {
    this.sessionSubject.next(null)
    this.sessionSubject.complete()
    this.workspaces.stop()
  }
}

export { Runtime }
