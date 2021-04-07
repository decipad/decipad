import { Observable } from 'rxjs'
import { Runtime } from './runtime'
import { replica, Replica } from './replica'
import { Operation as SlateOperation } from 'slate';

class PadEditor {
  replica: Replica<SyncPadDoc>
  slateOpsObservable: Observable<SlateOperation>

  constructor(padId: Id, runtime: Runtime) {
    const defaultInitialValue = {
      children: [
        {
          children: [
            {
              type: 'paragraph',
              text: '',
            },
          ],
        },
      ]
    }

    this.replica = replica<SyncPadDoc>(`padcontent:${padId}`, runtime.actorId, defaultInitialValue)
    this.slateOpsObservable = new Observable((observer) => {
      console.log('observer', observer)
    })
  }

  getValue(): SyncPadDoc {
    return this.replica.getValue()
  }

  slateOps(): Observable<SlateOperation> {
    return this.slateOpsObservable
  }

  sendSlateOperations(ops: SlateOperation[]) {
    console.log(ops)
  }

}

export { PadEditor }