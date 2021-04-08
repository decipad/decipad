import { Observable } from 'rxjs'
import debounce from 'lodash.debounce';
import { Operation as SlateOperation } from 'slate';
import { Runtime } from './runtime'
import { replica, Replica } from './replica'
import { fromSlateOpType, SupportedSlateOpTypes } from './from-slate-op';
import { toJS } from './utils/to-js'
import { toSync } from './utils/to-sync'
import { Computer } from './computer'

class PadEditor {
  slateOpQueue: SlateOperation[] = [];
  replica: Replica<SyncPadDoc>
  slateOpsObservable: Observable<SlateOperation>
  processSlateOps: () => void
  computer: Computer

  constructor(padId: Id, runtime: Runtime) {
    this.debouncedProcessSlateOps = this.debouncedProcessSlateOps.bind(this);
    this.processSlateOps = debounce(this.debouncedProcessSlateOps, 500).bind(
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

    this.replica = replica<SyncPadDoc>(`padcontent:${padId}`, runtime.actorId, defaultInitialValue)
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
    this.processSlateOps()
  }

  stop() {
    this.replica.stop()
  }

  debouncedProcessSlateOps() {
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

        applyOp(doc, op);
      }
    })
    this.replica.flush()
    this.computer.reset()
  }

  flush() {
    this.debouncedProcessSlateOps()
  }

  resultAt(blockId: string, line: number): Promise<ComputationResult> {
    return this.computer.resultAt(blockId, line)
  }
}

export { PadEditor }