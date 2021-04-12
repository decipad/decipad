import { Observable } from 'rxjs'
import debounce from 'lodash.debounce';
import { Operation as SlateOperation } from 'slate';
import { Runtime } from './runtime'
import { createReplica, Replica } from './replica'
import { fromSlateOpType, SupportedSlateOpTypes } from './from-slate-op';
import { toJS } from './utils/to-js'
import { toSync } from './utils/to-sync'
import { Computer } from './computer'

class PadEditor {
  slateOpQueue: SlateOperation[] = [];
  replica: Replica<SyncPadDoc>
  slateOpsObservable: Observable<SlateOperation>
  debouncedProcessSlateOps: () => void
  computer: Computer
  subscriptionCountObservable: Observable<number>

  constructor(public padId: Id, runtime: Runtime) {
    this.processSlateOps = this.processSlateOps.bind(this);
    this.debouncedProcessSlateOps = debounce(this.processSlateOps, 500).bind(
      this
    );
    const defaultInitialValue = toSync([
      {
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
    ]) as SyncPadDoc

    this.replica = createReplica<SyncPadDoc>(`padcontent:${padId}`, runtime.userId, runtime.actorId, defaultInitialValue)
    this.subscriptionCountObservable = this.replica.subscriptionCountObservable
    this.slateOpsObservable = new Observable((observer) => {
      console.log('observer', observer)
    })
    this.computer = new Computer(this.replica)
  }

  getValue(): SyncPadDoc {
    return toJS(this.replica.getValue())
  }

  slateOps(): Observable<SlateOperation> {
    return this.slateOpsObservable
  }

  sendSlateOperations(ops: SlateOperation[]) {
    this.slateOpQueue = this.slateOpQueue.concat(ops)
    this.debouncedProcessSlateOps()
  }

  stop() {
    this.flush()
    this.replica.stop()
  }

  processSlateOps() {
    const ops = this.slateOpQueue;
    if (ops.length === 0) {
      return
    }
    this.slateOpQueue = [];
    this.replica.mutate((doc) => {
      for (const op of ops) {
        if (op.isRemote === true) {
          continue;
        }
        const applyOp = fromSlateOpType(
          ((op as unknown) as ExtendedSlateOperation)
            .type as SupportedSlateOpTypes
        );

        if (applyOp === undefined) {
          continue;
        }

        applyOp(doc as SyncPadValue, op);
      }
    })
    this.replica.flush()
    this.computer.reset()
  }

  flush() {
    this.processSlateOps()
  }

  resultAt(blockId: string, line: number): Promise<ComputationResult> {
    this.flush()
    return this.computer.resultAt(blockId, line)
  }
}

export { PadEditor }