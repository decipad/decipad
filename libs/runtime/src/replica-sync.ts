import { Observable, Subscription, Subject } from 'rxjs';
import Automerge, { Change, Doc } from 'automerge';
import debounce from 'lodash.debounce';
import { Runtime } from './runtime';
import { fnQueue } from './utils/fn-queue';

export class ReplicaSync<T> {
  private subscriptionCountSubscription: Subscription;
  private localChangesSubscription: Subscription;
  private remoteChangesSubscription: Subscription;
  private subscribed = false;
  private debouncedSendChanges: { (): void; cancel: () => void };
  public changes: Subject<Change[]> = new Subject<Change[]>();
  private latest: Doc<{ value: T}> | null = null;
  private queue = fnQueue();

  constructor(private topic: string, private runtime: Runtime, private localChangesObservable: Observable<Mutation<Doc<{ value: T }>>>, private subscriptionCountObservable: Observable<number>) {

    this.sendChanges = this.sendChanges.bind(this);
    this.debouncedSendChanges = debounce(this.sendChanges, 3000);

    this.subscriptionCountSubscription = this.subscriptionCountObservable.subscribe((observerCount) => {
      if (observerCount === 0 && this.subscribed) {
        this.unsubscribe();
      } else if (observerCount > 0 && !this.subscribed) {
        this.subscribe();
      }
    });

    this.localChangesSubscription = localChangesObservable.subscribe(({ after }) => {
      this.latest = after;
      this.debouncedSendChanges();
    })
  }

  private subscribe() {
    if (this.subscribed) {
      return
    }
    const remoteChangesObservable = this.runtime.sync.subscribe(this.topic, this.localChangesObservable);
    this.remoteChangesSubscription = remoteChangesObservable.subscribe((changes: Change[]) => {
      this.changes.next(changes);
    })
    console.log(this.remoteChangesSubscription)
    this.subscribed = true;
  }

  private unsubscribe() {
    this.runtime.sync.unsubscribe(this.topic, this.localChangesObservable);
    this.subscribed = false;
  }

  private sendChanges() {
    this.queue.push(async () => {
      if (!this.latest) {
        return;
      }
      const response = await fetch(this.topic, {
        method: 'PUT',
        body: Automerge.save(this.latest),
        headers: {
          'Content-Type': 'text/text'
        }
      });

      if (!response.ok) {
        console.error('Failed to send data to remote:' + (await response.text()));
        this.debouncedSendChanges();
        return;
      }

      this.latest = null;
    })
  }

  stop() {
    this.subscriptionCountSubscription.unsubscribe();
    this.localChangesSubscription.unsubscribe();
    if (this.subscribed) {
      this.unsubscribe();
    }
    this.changes.complete();
    this.debouncedSendChanges.cancel();
  }
}
