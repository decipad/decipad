import { Observable, BehaviorSubject } from 'rxjs';
import { createReplica, Replica } from './replica'

export function invertedIndex<T extends Identifiable>(
  name: string,
  actorId: string,
  changeObservable: Observable<Mutation<T>>,
  extract: (o: T) => string[]
  ): InvertedIndex {
  const replicaByKey: Map<string, Replica<Id[]>> = new Map()
  const keysSubject = new BehaviorSubject<string[]>([])

  const subscription = changeObservable.subscribe(({ before, after }) => {
    const keysBefore = before !== null ? extract(before) : []
    const keysAfter = after !== null ? extract(after) : []

    const id = before !== null ? before.id : after!.id
    for (const key of keysAfter) {
      const index = keysBefore.indexOf(key)
      if (index < 0) {
        ensureEntry(key, id)
        keysBefore.splice(index, 1)
      }
    }
    for (const removeKey of keysBefore) {
      removeEntry(removeKey, id)
    }
  })

  function keys(): Observable<Id[]> {
    return keysSubject
  }

  function get(key: string): Observable<AsyncSubject<Id[]>> {
    if (!replicaByKey.has(key)) {
      throw new Error(`index does not contain key ${key}`)
    }
    return replicaByKey.get(key)!.observable
  }

  async function ensureEntry(key: string, id: Id) {
    const replica = getReplicaForKey(key)
    replica.mutate((ids) => {
      if (ids.indexOf(id) < 0) {
        ids.push(id)
      }
    })
    await replica.flush() // TODO: do not save index every time we make a change
    keysSubject.next(Array.from(replicaByKey.keys()).sort())
  }

  async function removeEntry(key: string, id: Id) {
    const replica = getReplicaForKey(key)
    const result = replica.mutate((ids) => {
      const index = ids.indexOf(id)
      if (index >= 0) {
        ids.splice(index, 1)
      }
    })
    if (result!.length === 0) {
      replicaByKey.delete(key)
      await replica.remove()
    } else {
      await replica.flush() // TODO: do not save index every time we make a change
    }
    keysSubject.next(Array.from(replicaByKey.keys()).sort())
  }

  function getReplicaForKey(key: string): Replica<Id[]> {
    let replica: Replica<Id[]> | undefined = replicaByKey.get(key)
    if (replica === undefined) {
      replica = createReplica<Id[]>(`${name}:${key}`, actorId, [])
      replicaByKey.set(key, replica)
    }
    return replica
  }

  function stop() {
    subscription.unsubscribe()
    for (let replica of replicaByKey.values()) {
      replica.stop()
    }
    replicaByKey.clear()
  }

  return {
    keys,
    get,
    stop
  }
}

export interface InvertedIndex {
  keys(): Observable<Id[]>
  get(key: string): Observable<AsyncSubject<Id[]>>
  stop(): void
}