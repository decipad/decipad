import { Observer } from 'rxjs'
import { Runtime } from './runtime'
import { replica, Replica } from './replica'

class PadEditor {
  replica: SyncPadDoc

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

    this.replica = replica<SyncPadDoc>(`padcontent:${padId}`, this.runtime.actorId, defaultInitialValues)
  }

  getValue(): SyncPadDoc {
    return this.replica.getValue()
  }

  slateOps(): Observer {

  }

}