import { Observable, Subscription, Subject } from 'rxjs';
import Automerge, { Change, Doc } from 'automerge';
import debounce from 'lodash.debounce';
import { Runtime } from './runtime';
import { fnQueue } from './utils/fn-queue';
// import retry from 'promise-retry';

const retry = (fn) => fn();

export class ReplicaSync<T> {
  private subscriptionCountSubscription: Subscription;
  private localChangesSubscription: Subscription;
  private remoteOpsSubscription: Subscription | null = null;
  private subscribed = false;
  private debouncedSendChanges: { (): void; cancel: () => void };
  public remoteChanges: Subject<Change[]> = new Subject<Change[]>();
  public remoteDoc: Subject<Doc<{ value: T }>> = new Subject<Doc<{ value: T }>>();
  private latest: Doc<{ value: T}> | null = null;
  private queue = fnQueue();
  private stopped = false;

  constructor(private topic: string, private runtime: Runtime, private localChangesObservable: Observable<Mutation<Doc<{ value: T }>>>, private subscriptionCountObservable: Observable<number>) {

    this.sendChanges = this.sendChanges.bind(this);
    this.debouncedSendChanges = debounce(this.sendChanges, 3000);

    this.subscriptionCountSubscription = this.subscriptionCountObservable.subscribe((observerCount) => {
      console.log(`observer count for ${topic} is ${observerCount}`)
      if (observerCount === 0) {
        this.queue.push(() => this.unsubscribe());
      } else if (observerCount > 0) {
        this.queue.push(() =>this.subscribe())
      }
    });

    this.localChangesSubscription = localChangesObservable.subscribe(({ after }) => {
      this.latest = after;
      this.debouncedSendChanges();
    })

    this.fetchFromRemote().then(() => this.sendChanges())
  }

  private subscribe(): Promise<void> {
    return new Promise((resolve) => {
      // TODO: Have a timeout and perhaps reject subscribe call?
      if (this.subscribed) {
        resolve()
        return
      }

      const remoteOpsObservable = this.runtime.sync.subscribe(this.topic, this.localChangesObservable);
      this.remoteOpsSubscription = remoteOpsObservable.subscribe((remoteOp: RemoteOp) => {
        console.log('REMOTE OP', remoteOp)
        switch(remoteOp.op) {
          case 'subscribed':
            resolve()
            break

          case 'unsubscribed':
          if (this.remoteOpsSubscription !== null) {
            this.remoteOpsSubscription.unsubscribe()
            this.remoteOpsSubscription = null
          }
          break

          case 'changed':
          if (remoteOp.changes === null) {
            this.queue.push(() => this.fetchFromRemote())
          } else if (remoteOp.changes.length > 0) {
            this.queue.push(() => this.integrateRemoteChanges(remoteOp.changes!))
          }
          break
        }

      })
      this.subscribed = true;
    })
  }

  private async unsubscribe() {
    if (!this.subscribed) {
      return
    }
    this.runtime.sync.unsubscribe(this.topic, this.localChangesObservable);
    this.subscribed = false;
  }

  private sendChanges() {
    const retryOptions = {
      retries: process.browser ? Infinity : 0,
      randomize: true
    };

    this.queue.push(
      () => retry(async () => {
        console.log('RETRY 2');
        if (this.stopped || !this.latest) {
          return;
        }
        const response = await fetch('/api' + this.topic, {
          method: 'PUT',
          body: Automerge.save(this.latest),
          headers: {
            'Content-Type': 'text/text'
          }
        });

        if (!response.ok) {
          const message = `Failed to send data to remote: ${await response.text()}`
          console.error(message);
          throw new Error(message)
          return;
        }

        this.latest = null;
      }, retryOptions)
    )
  }

  async fetchFromRemote() {
    const retryOptions = {
      retries: process.browser ? Infinity : 0,
      randomize: true
    };
    this.queue.push(
      () => retry(async () => {
        console.log('RETRY 1');
        const resp = await fetch('/api' + this.topic)
        if (resp.status === 404) {
          this.sendChanges();
          return;
        }
        if (!resp.ok) {
          throw new Error('response was not ok: ' + resp.status + ': ' + await resp.text())
        }
        const doc = await resp.text();
        if (doc.length > 0) {
          this.remoteDoc.next(Automerge.load(doc));
        }
      }, retryOptions)
    )
  }

  async integrateRemoteChanges(changes: Change[]) {
    this.remoteChanges.next(changes)
  }

  stop() {
    this.stopped = true;
    this.subscriptionCountSubscription.unsubscribe();
    this.localChangesSubscription.unsubscribe();
    if (this.remoteOpsSubscription !== null) {
      this.remoteOpsSubscription.unsubscribe();
    }
    if (this.subscribed) {
      this.unsubscribe();
    }

    this.remoteChanges.complete();
    this.remoteDoc.complete();
    this.debouncedSendChanges.cancel();
  }
}
