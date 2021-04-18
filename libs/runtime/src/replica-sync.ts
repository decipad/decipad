import { Observable, Subscription, Subject } from 'rxjs';
import Automerge, { Change, Doc } from 'automerge';
import debounce from 'lodash.debounce';
import { Runtime } from './runtime';
import { fnQueue } from './utils/fn-queue';

export class ReplicaSync<T> {
  private subscriptionCountSubscription: Subscription;
  private localChangesSubscription: Subscription;
  private remoteChangesSubscription: Subscription | null = null;
  private subscribed = false;
  private debouncedSendChanges: { (): void; cancel: () => void };
  public remoteChanges: Subject<Change[]> = new Subject<Change[]>();
  public remoteDoc: Subject<Doc<{ value: T }>> = new Subject<Doc<{ value: T }>>();
  private latest: Doc<{ value: T}> | null = null;
  private queue = fnQueue();

  constructor(private topic: string, private runtime: Runtime, private localChangesObservable: Observable<Mutation<Doc<{ value: T }>>>, private subscriptionCountObservable: Observable<number>) {

    this.sendChanges = this.sendChanges.bind(this);
    this.debouncedSendChanges = debounce(this.sendChanges, 3000);

    this.subscriptionCountSubscription = this.subscriptionCountObservable.subscribe((observerCount) => {
      console.log(`observer count for ${topic} is ${observerCount}`)
      if (observerCount === 0) {
        this.unsubscribe();
      } else if (observerCount > 0) {
        this.subscribe();
      }
    });

    this.localChangesSubscription = localChangesObservable.subscribe(({ after }) => {
      this.latest = after;
      this.debouncedSendChanges();
    })

    this.fetchFromRemote()
  }

  private subscribe() {
    if (this.subscribed) {
      return
    }
    const remoteChangesObservable = this.runtime.sync.subscribe(this.topic, this.localChangesObservable);
    this.remoteChangesSubscription = remoteChangesObservable.subscribe((changes: Change[]) => {
      // TODO: apply remote changes as they come
      //this.remoteChanges.next(changes);
      if (changes.length === 0) {
        this.fetchFromRemote()
      }
    })
    this.subscribed = true;
  }

  private unsubscribe() {
    if (!this.subscribed) {
      return
    }
    this.runtime.sync.unsubscribe(this.topic, this.localChangesObservable);
    this.subscribed = false;
  }

  private sendChanges() {
    this.queue.push(async () => {
      if (!this.latest) {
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
        console.error('Failed to send data to remote:' + (await response.text()));
        this.debouncedSendChanges(); // TODO: reschedule
        return;
      }

      this.latest = null;
    })
  }

  async fetchFromRemote() {
    try {
      const resp = await fetch('/api' + this.topic)
      if (!resp.ok) {
        throw new Error('response was not ok: ' + resp.status + ': ' + await resp.text())
      }
      const doc = await resp.text();
      if (doc.length > 0) {
        this.remoteDoc.next(Automerge.load(doc));
      }
    } catch (err) {
      console.error('Error fetching from remote', err)
      // TODO: reschedule
    }
  }

  stop() {
    this.subscriptionCountSubscription.unsubscribe();
    this.localChangesSubscription.unsubscribe();
    if (this.remoteChangesSubscription !== null) {
      this.remoteChangesSubscription.unsubscribe();
    }
    if (this.subscribed) {
      this.unsubscribe();
    }

    this.remoteChanges.complete();
    this.remoteDoc.complete();
    this.debouncedSendChanges.cancel();
  }
}
