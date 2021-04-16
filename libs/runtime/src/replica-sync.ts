import { Observable, Subscription, Subject } from 'rxjs';
import { Change, Doc } from 'automerge';
import { Runtime } from './runtime';

export class ReplicaSync<T> {
  private subscriptionCountSubscription: Subscription;
  private localChangesSubscription: Subscription;
  private remoteChangesSubscription: Subscription;
  private subscribed = false;
  public changes: Subject<Change[]> = new Subject<Change[]>();

  constructor(private topic: string, private runtime: Runtime, private localChangesObservable: Observable<Mutation<Doc<{ value: T }>>>, private subscriptionCountObservable: Observable<number>) {
    this.subscriptionCountSubscription = this.subscriptionCountObservable.subscribe((observerCount) => {
      if (observerCount === 0 && this.subscribed) {
        this.unsubscribe();
      } else if (observerCount > 0 && !this.subscribed) {
        this.subscribe();
      }
    });

    this.localChangesSubscription = localChangesObservable.subscribe(({ before, after }) => {
      // console.log({ before, after })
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
    this.subscribed = true;
  }

  private unsubscribe() {
    this.runtime.sync.unsubscribe(this.topic, this.localChangesObservable);
    this.subscribed = false;
  }

  stop() {
    this.subscriptionCountSubscription.unsubscribe();
    this.localChangesSubscription.unsubscribe();
    if (this.subscribed) {
      this.unsubscribe();
    }
    this.changes.complete();
  }
}
