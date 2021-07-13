import { Observable, Subscription, Subject, BehaviorSubject } from 'rxjs';
import Automerge, { Change, Doc } from 'automerge';
import debounce from 'lodash.debounce';
import { Sync } from './sync';
import { fnQueue } from './utils/fn-queue';
import { encode } from './utils/resource';
import { Mutation, RemoteOp, SyncStatus } from './types';

export type { Mutation };

export class ReplicaSync<T> {
  public syncStatus = new BehaviorSubject<SyncStatus>(SyncStatus.Unknown);

  private maxRetryIntervalMs: number;
  private sendChangesDebounceMs: number;
  private fetchPrefix: string;

  private topic: string;
  private sync: Sync<T>;
  private localChangesObservable: Observable<Mutation<Doc<{ value: T }>>>;
  private subscriptionCountObservable: Observable<number>;

  private subscriptionCountSubscription: Subscription | null = null;
  private localChangesSubscription: Subscription | null = null;
  private remoteOpsSubscription: Subscription | null = null;
  private subscribed = false;
  private debouncedTryReconcile: { (): void; cancel: () => void };
  public remoteChanges: Subject<Change[]> = new Subject<Change[]>();
  public remoteDoc: Subject<Doc<{ value: T }>> = new Subject<
    Doc<{ value: T }>
  >();
  private latest: Doc<{ value: T }> | null = null;
  private queue = fnQueue();
  private stopped = false;
  private lastFromRemote: Doc<{ value: T }> | null = null;
  private lastSentChangeCount = Infinity;
  private reconcileLock: {} | null = null;
  private needsReconcile = true;
  private recoveringReconcile = false;

  constructor({
    maxRetryIntervalMs,
    sendChangesDebounceMs,
    fetchPrefix,
    topic,
    sync,
    localChangesObservable,
    subscriptionCountObservable,
    start,
  }: {
    maxRetryIntervalMs: number;
    sendChangesDebounceMs: number;
    fetchPrefix: string;
    topic: string;
    sync: Sync<T>;
    localChangesObservable: Observable<Mutation<Doc<{ value: T }>>>;
    subscriptionCountObservable: Observable<number>;
    start: boolean;
  }) {
    this.maxRetryIntervalMs = maxRetryIntervalMs;
    this.sendChangesDebounceMs = sendChangesDebounceMs;
    this.fetchPrefix = fetchPrefix;

    this.topic = topic;

    this.sync = sync;
    this.localChangesObservable = localChangesObservable;
    this.subscriptionCountObservable = subscriptionCountObservable;

    this.tryReconcile = this.tryReconcile.bind(this);
    this.debouncedTryReconcile = debounce(
      this.tryReconcile,
      this.sendChangesDebounceMs
    );

    if (start) {
      this.start();
    }
  }

  public start() {
    this.subscriptionCountSubscription =
      this.subscriptionCountObservable.subscribe((observerCount) => {
        if (observerCount === 0) {
          this.unsubscribe();
        } else if (observerCount > 0) {
          this.queue
            .push(async () => {
              console.log('subscribing...');
              await this.subscribe();
              console.log('SUBSCRIBED!');
            })
            .catch((err) => {
              console.error(err);
            });
        }
      });

    this.localChangesSubscription = this.localChangesObservable.subscribe(
      ({ after }) => {
        this.latest = after;
        this.syncStatus.next(SyncStatus.LocalChanged);
        this.needsReconcile = true;
        this.debouncedTryReconcile();
        console.log('pending count: ' + this.queue.pendingCount());
      }
    );

    this.tryReconcile();
  }

  public stop() {
    this.subscriptionCountSubscription?.unsubscribe();
    this.localChangesSubscription?.unsubscribe();
    if (this.remoteOpsSubscription !== null) {
      this.remoteOpsSubscription.unsubscribe();
    }
    this.unsubscribe();

    this.remoteChanges.complete();
    this.remoteDoc.complete();
    this.debouncedTryReconcile.cancel();
    this.tryReconcile()
      .catch(() => {
        // ignore
      })
      .finally(() => {
        this.stopped = true;
        this.lastFromRemote = null;
        this.syncStatus.complete();
      }); // One last attempt
  }

  private subscribe(): Promise<void> {
    return new Promise((resolve) => {
      // TODO: Have a timeout and perhaps reject subscribe call?
      if (this.subscribed) {
        resolve();
        return;
      }

      const remoteOpsObservable = this.sync.subscribe(
        this.topic,
        this.localChangesObservable
      );
      this.remoteOpsSubscription = remoteOpsObservable.subscribe(
        (remoteOp: RemoteOp) => {
          switch (remoteOp.op) {
            case 'subscribed':
              this.subscribed = true;
              resolve();
              break;

            case 'unsubscribed':
              this.subscribed = false;
              if (this.remoteOpsSubscription !== null) {
                this.remoteOpsSubscription.unsubscribe();
                this.remoteOpsSubscription = null;
              }
              break;

            case 'changed':
              try {
                this.integrateRemoteChanges(remoteOp.changes!);
              } catch (err) {
                console.error('Error integrating remote changes: ', err);
                this.needsReconcile = true;
                this.tryReconcile();
              }

          }
        }
      );
    });
  }

  private async unsubscribe() {
    if (!this.subscribed) {
      return;
    }
    this.sync.unsubscribe(this.topic, this.localChangesObservable);
    this.subscribed = false;
  }

  // private fetch() {
  //   this.queue
  //     .push(() => this._fetch())
  //     .catch(() => {
  //       if (!this.stopped) {
  //         setTimeout(() => this.fetch(), this.randomRetryTimeout());
  //       }
  //     });
  // }

  // private async _fetch() {
  //   try {
  //     await this.attemptFetchFromRemote();
  //     await this.attemptSendChanges(); // reconcile
  //   } catch (err) {
  //     if (this.latest !== null) {
  //       await this.attemptSendChanges();
  //     }
  //     throw err;
  //   }
  // }

  // private sendChanges() {
  //   if (this.latest !== null) {
  //     console.log('sendChanges');
  //     this.queue
  //       .push(async () => {
  //         console.log('sending changes');
  //         await this.attemptSendChanges();
  //         console.log('sent changes');
  //         console.log('reconciling');
  //         await this.reconcile();
  //         console.log('reconciled');
  //       })
  //       .catch((err) => {
  //         this.syncStatus.next(SyncStatus.Errored);
  //         console.error(err);
  //         setTimeout(() => this.sendChanges(), this.randomRetryTimeout());
  //       });
  //   }
  // }

  private async tryReconcile(): Promise<void> {
    if (this.recoveringReconcile || !this.needsReconcile) {
      return;
    }
    await this.queue
      .push(async () => {
        console.log('tryReconcile');
        if (this.recoveringReconcile || !this.needsReconcile) {
          return;
        }
        this.syncStatus.next(SyncStatus.Reconciling);
        await this.reconcile();
        this.needsReconcile = false;
        this.syncStatus.next(SyncStatus.Reconciled);
      })
      .catch((err) => {
        this.syncStatus.next(SyncStatus.Errored);
        console.error(err);
        if (!this.stopped && ! this.recoveringReconcile) {
          this.recoverReconcile();
        }
      });
  }

  private async scheduleRecoverReconcile() {
    setTimeout(() => this.recoverReconcile(), this.randomRetryTimeout());
  }

  private async recoverReconcile() {
    this.recoveringReconcile = true;
    try {
      await this.reconcile();
      this.needsReconcile = false;
      this.recoveringReconcile = false;
    } catch (err) {
      this.syncStatus.next(SyncStatus.Errored);
      this.scheduleRecoverReconcile();
    }
  }

  private async reconcile() {
    let error: Error | null = null;
    do {
      try {
        await this.attemptSendChanges();
      } catch (err) {
        error = err;
      }

      try {
        await this.attemptFetchFromRemote();
      } catch (err) {
        error = err;
      }

    } while (!error && this.lastSentChangeCount > 0);
    if (error) {
      throw error;
    }
  }

  private async attemptSendChanges() {
    if (this.stopped || this.latest === null) {
      throw new Error('nothing to send');
    }
    if (this.lastFromRemote === null) {
      await this.attemptSendEverything();
    } else {
      try {
        await this.attempSendOnlyChanges();
      } catch (err) {
        await this.attemptSendEverything();
      }
    }
  }

  private async attempSendOnlyChanges() {
    const lastRemote = this.lastFromRemote!;
    const latest = this.latest!;

    const changes = Automerge.getChanges(lastRemote, latest);

    if (changes.length > 0) {
      const response = await fetch(this.remoteUrl() + '/changes', {
        method: 'PUT',
        body: JSON.stringify(changes),
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
      });

      if (!response.ok) {
        const message = `Failed to send data to remote: ${
          response.status
        } - ${await response.text()}`;
        throw new Error(message);
      }
    }
    this.lastSentChangeCount = changes.length;
    this.lastFromRemote = Automerge.applyChanges(lastRemote, changes);
  }

  private async attemptSendEverything() {
    const latest = this.latest!;
    const response = await fetch(this.remoteUrl(), {
      method: 'PUT',
      body: Automerge.save(latest),
      headers: {
        'Content-Type': 'text/plain',
      },
    });

    if (!response.ok) {
      const message = `Failed to send data to remote: ${await response.text()}`;
      throw new Error(message);
    }
    this.lastFromRemote = latest;
  }

  async attemptFetchFromRemote() {
    if (this.stopped) {
      throw new Error('stopped');
    }
    const resp = await fetch(this.remoteUrl());
    if (!resp.ok) {
      throw new Error(
        'response was not ok: ' + resp.status + ': ' + (await resp.text())
      );
    }
    const doc = await resp.text();
    if (doc.length > 0) {
      const remoteDoc = Automerge.load(doc) as Doc<{ value: T }>;
      this.lastFromRemote = remoteDoc;
      if (this.latest === null) {
        this.latest = remoteDoc;
      }
      this.remoteDoc.next(remoteDoc);
    }
  }

  private integrateRemoteChanges(changes: Change[]) {
    if (changes.length > 0) {
      if (this.lastFromRemote !== null) {
        this.lastFromRemote = Automerge.applyChanges(
          this.lastFromRemote,
          changes
        );
        this.syncStatus.next(SyncStatus.RemoteChanged);
      } else {
        this.needsReconcile = true;
        this.tryReconcile();
      }
      this.remoteChanges.next(changes);
    }
  }

  private remoteUrl(): string {
    return this.fetchPrefix + '/api/syncdoc/' + encode(this.topic);
  }

  private randomRetryTimeout() {
    return Math.ceil(Math.random() * this.maxRetryIntervalMs);
  }
}
