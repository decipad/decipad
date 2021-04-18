import { Observable, Subscription } from 'rxjs';
import { Doc, Change } from 'automerge';
import { SyncSubscriptionManager } from './sync-subscription-manager';

export class Sync<T> {
  private subscriptionManager = new SyncSubscriptionManager<T>();
  private subscriptionManagerTopicSubscription: Subscription;
  private topics = new Set<string>();
  private connection: WebSocket | null = null;

  constructor() {
    this.subscriptionManagerTopicSubscription = this.subscriptionManager.topicObservable.subscribe(({ op, topic }) => {
      console.log('topic op:', { op, topic })
      switch(op) {
        case 'add':
          if (!this.topics.has(topic)) {
            // TODO: get
            this.topics.add(topic);
            this.subscribeRemote(topic);
          }
          break;
        case 'remove':
          if (this.topics.has(topic)) {
            // TODO: cancel
            this.topics.delete(topic);
            this.unsubscribeRemote(topic);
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

  private subscribeRemote(topic: string) {
    const conn = this.connection
    if (conn !== null && conn.readyState === WebSocket.OPEN) {
      conn.send(JSON.stringify(['subscribe', topic]))
    } else {
      this.connect()
    }
  }

  private unsubscribeRemote(topic: string) {
    const conn = this.connection
    if (conn !== null && conn.readyState === WebSocket.OPEN) {
      conn.send(JSON.stringify(['unsubscribe', topic]))
      if (this.topics.size === 0) {
        conn.close()
      }
    }
  }

  private connect() {
    if (this.connection !== null && this.connection.readyState === WebSocket.CONNECTING) {
      return
    }
    this.connection = new WebSocket(process.env.DECI_WS_URL || 'ws://localhost:3333/ws')
    this.connection.onopen = this.onWebsocketOpen.bind(this)
    this.connection.onclose = this.onWebsocketClose.bind(this)
    this.connection.onmessage = this.onWebsocketMessage.bind(this)
  }

  private onWebsocketOpen() {
    if (this.topics.size === 0 && this.connection !== null) {
      this.connection.close()
    } else {
      for (const topic of this.topics) {
        this.subscribeRemote(topic)
      }
    }
  }

  private onWebsocketMessage(event: MessageEvent) {
    const m = JSON.parse(event.data)
    const { topic } = m
    // TODO: extract changes from message (once they come)
    this.subscriptionManager.notifyRemote(topic, [])
  }

  private onWebsocketClose() {
    this.connection = null
  }
}