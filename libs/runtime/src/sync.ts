import { Observable, Subscription } from 'rxjs';
import { Doc, Change } from 'automerge';
import { SyncSubscriptionManager } from './sync-subscription-manager';

export class Sync<T> {
  private subscriptionManager = new SyncSubscriptionManager<T>();
  private subscriptionManagerTopicSubscription: Subscription;
  private topics = new Set<string>();

  constructor() {
    this.subscriptionManagerTopicSubscription = this.subscriptionManager.topicObservable.subscribe(({ op, topic }) => {
      switch(op) {
        case 'add':
          if (!this.topics.has(topic)) {
            // TODO: get
            this.topics.add(topic);
          }
          break;
        case 'remove':
          if (this.topics.has(topic)) {
            // TODO: cancel
            this.topics.delete(topic);
          }
          break;
      }
    });
  }

  subscribe(topic: string, localChangesObservable: Observable<Mutation<Doc<{ value: T}>>>): Observable<Change[]> {
    return this.subscriptionManager.subscribe(topic, localChangesObservable);
  }

  unsubscribe(topic: string, localChangesObservable: Observable<Mutation<Doc<{ value: T}>>>) {
    this.subscriptionManager.unsubscribe(topic, localChangesObservable);
  }

  stop() {
    this.subscriptionManagerTopicSubscription.unsubscribe();
    this.subscriptionManager.stop();
  }
}