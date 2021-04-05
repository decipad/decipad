import { Doc } from 'automerge';
import Automerge from 'automerge';
import { BehaviorSubject } from 'rxjs';

class Replica<T> extends BehaviorSubject<T> {
  name: string
  actorId: string
  doc: Doc<{value: T}>

  constructor (name: string, actorId: string, initialValue: T) {
    super(initialValue)

    this.name = name
    this.actorId = actorId
    const str = window.localStorage.getItem(this.key())
    if (str) {
      this.doc = Automerge.load(str, this.actorId)
    } else {
      this.doc = Automerge.from({ value: initialValue }, this.actorId)
    }

    this.next(this.doc.value as T)
  }

  mutate(fn: (doc: T) => void): void {
    if (this.isStopped) {
      throw new Error('Cannot mutate because stopped')
    }
    this.doc = Automerge.change(this.doc, (doc) => {
      fn(doc.value as T)
      return doc
    })
    this.next(this.doc.value as T)
  }

  flush(): Promise<void> {
    return new Promise((resolve) => {
      window.localStorage.setItem(this.key(), Automerge.save(this.doc))
      resolve()
    })
  }

  key(): string {
    return `${this.actorId}:${this.name}`
  }

  stop() {
    this.complete()
  }
}

export { Replica }
