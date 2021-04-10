import { Subject } from 'rxjs'
import { Runtime } from './runtime'
import { List } from './list'
import { invertedIndex, InvertedIndex } from './inverted-index'
import { Replica, createReplica } from './replica'

export class Pads extends List {
  pads: Map<Id, Replica<Pad>> = new Map()
  byTag: InvertedIndex
  mutationsObservable = new Subject<Mutation<Pad>>()

  constructor (runtime: Runtime, workspaceId: Id) {
    super(runtime, `workspace:${workspaceId}:pads`)

    this.byTag = invertedIndex<Pad>(
      'padsByTag',
      runtime.actorId,
      this.mutationsObservable,
      (pad) => pad.tags
    )

    for (let id of this.replica.getValue()) {
      const value = this.getPadReplica(id).getValue()
      if (value !== null) {
        this.mutationsObservable.next({ before: null, after: value })
      }
    }
  }

  async create(pad: Pad) {
    const replica = this.getPadReplica(pad.id)
    const before = replica.getValue()
    const after = replica.mutate(() => pad)
    await replica.flush()
    await this.push(pad.id)
    this.mutationsObservable.next({ before, after })
  }

  async update(id: Id, pad: Partial<Pad>) {
    const replica = this.getPadReplica(id)
    const before = replica.getValue()
    const after = replica.mutate((padBefore) => {
      Object.assign(padBefore, pad)
    })
    await replica.flush()
    this.mutationsObservable.next({ before, after })
  }

  async removePad(padId: Id) {
    const replica = this.getPadReplica(padId)
    const before = replica.getValue()
    await replica.remove()
    await this.remove(padId)
    this.mutationsObservable.next({ before, after: null })
  }

  getPadReplica(id: Id): Replica<Pad> {
    let replica = this.pads.get(id)
    if (replica === undefined) {
      replica = createReplica(`pad:${id}`, this.runtime.actorId)
      this.pads.set(id, replica)
    }
    return replica
  }

  stop() {
    this.mutationsObservable.complete()
    for (let pad of this.pads.values()) {
      pad.stop()
    }
    this.byTag.stop()
  }
}