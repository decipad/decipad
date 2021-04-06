import { Doc } from 'automerge';
import Automerge from 'automerge';
import { Observable, Subject, concat } from 'rxjs';

function replica<T>(name: string, actorId: string, initialValue: T): Replica<T> {
  let doc: undefined | Doc<{ value: T }> = undefined
  let refCount = 0
  let more = new Subject<T>()

  const observable = concat(
    new Observable<T>((subscriber) => {
      refCount ++
      doc = getDoc()
      subscriber.next(doc.value as T)
      subscriber.complete()
    }),
    more,
    new Observable((subscriber) => {
      subscriber.complete()
      return () => {
        refCount --
        if (refCount === 0) {
          doc = undefined
        }
      }
    }) as Observable<T>
   )

  return {
    mutate,
    observable,
    flush,
    remove,
    getValue,
    stop
  }

  function mutate(fn: (doc: T) => void | T): void {
    let ldoc = getDoc()
    doc = Automerge.change(ldoc, (doc) => {
      const value = fn(doc.value as T)
      if (value !== undefined) {
        doc.value = value
      }
      return doc
    })
    more.next(doc.value as T)
  }

  function flush(): Promise<void> {
    return new Promise((resolve) => {
      if (!doc) {
        return resolve()
      }
      window.localStorage.setItem(key(), Automerge.save(doc))
      resolve()
    })
  }

  function stop() {
    more.complete()
  }

  function remove(): Promise<void> {
    return new Promise((resolve) => {
      window.localStorage.removeItem(key())
      more.complete()
      resolve()
    })
  }

  function getValue(): T {
    return getDoc().value as T
  }

  function loadDoc() {
    const str = window.localStorage.getItem(key())
    if (str) {
      doc = Automerge.load(str, actorId)
    } else {
      doc = Automerge.from({ value: initialValue }, actorId)
    }
  }

  function getDoc(): Doc<{ value: T }> {
    if (doc === undefined) {
      loadDoc()
    }
    if (doc === undefined) {
      throw new Error('doc should exist')
    }

    return doc
  }

  function key(): string {
    return `${actorId}:${name}`
  }
}

interface Replica<T> {
  mutate: (fn: (doc: T) => void | T) => void
  observable: Observable<T>,
  flush: () => Promise<void>,
  remove: () => Promise<void>,
  getValue: () => T,
  stop: () => void
}

export { replica, Replica }
