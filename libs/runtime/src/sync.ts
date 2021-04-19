import { Observable, Subscription } from 'rxjs';
import { Doc } from 'automerge';
import { SyncSubscriptionManager } from './sync-subscription-manager';
// import retry from 'promise-retry';

const retry = (fn) => fn();

export class Sync<T> {
  private subscriptionManager = new SyncSubscriptionManager<T>();
  private subscriptionManagerTopicSubscription: Subscription;
  private topics = new Set<string>();
  private connection: WebSocket | null = null;
  private retryConnection: Promise<void> | null = null;
  private stopped = false;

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
            if (this.topics.size === 0) {
              this.disconnect();
            }
          }
          break;
      }
    });
  }

  subscribe(topic: string, localChangesObservable: Observable<Mutation<Doc<{ value: T}>>>): Observable<RemoteOp> {
    return this.subscriptionManager.subscribe(topic, localChangesObservable);
  }

  unsubscribe(topic: string, localChangesObservable: Observable<Mutation<Doc<{ value: T}>>>) {
    this.subscriptionManager.unsubscribe(topic, localChangesObservable);
  }

  stop() {
    this.stopped = true;
    this.subscriptionManagerTopicSubscription.unsubscribe();
    this.subscriptionManager.stop();
    this.disconnect();
  }

  private disconnect() {
    if (this.connection !== null && this.connection.readyState !== WebSocket.CLOSED && this.connection.readyState !== WebSocket.CLOSING) {
      this.connection.close();
      this.connection = null;
    }
  }

  private subscribeRemote(topic: string) {
    const conn = this.connection
    if (conn !== null && conn.readyState === WebSocket.OPEN) {
      conn.send(JSON.stringify(['subscribe', topic]));
    } else {
      this.connect();
    }
  }

  private unsubscribeRemote(topic: string) {
    const conn = this.connection;
    if (conn !== null && conn.readyState === WebSocket.OPEN) {
      conn.send(JSON.stringify(['unsubscribe', topic]));
      if (this.topics.size === 0) {
        conn.close();
      }
    }
  }

  private connect() {
    if (this.retryConnection !== null) {
      return;
    }
    const retryOptions = {
      retries: process.browser ? Infinity : 0,
      randomize: true
    };

    this.retryConnection = retry(async () => {
      console.log('RETRY 3');
      if (this.stopped) {
        return;
      }
      if (this.topics.size === 0) {
        return;
      }
      if (this.connection !== null && this.connection.readyState === WebSocket.CONNECTING) {
        return;
      }
      this.connection = new WebSocket(process.env.DECI_WS_URL || 'ws://localhost:3333/ws');
      this.connection.onopen = this.onWebsocketOpen.bind(this);
      this.connection.onclose = this.onWebsocketClose.bind(this);
      this.connection.onmessage = this.onWebsocketMessage.bind(this);
    }, retryOptions);
  }

  private onWebsocketOpen() {
    this.retryConnection = null;
    if (this.topics.size === 0 && this.connection !== null) {
      this.connection.close();
    } else {
      for (const topic of this.topics) {
        this.subscribeRemote(topic);
      }
    }
  }

  private onWebsocketMessage(event: MessageEvent) {
    const m = JSON.parse(event.data) as RemoteWebSocketOp;
    const { o: op, t: topic, c: changes = null } = m;

    let opString: RemoteOp['op']
    switch (op) {
      case 's':
      opString = 'subscribed';
      break

      case 'u':
      opString = 'unsubscribed';
      break

      case 'c':
      opString = 'changed';
      break

      default:
        throw new Error('Unsupported operation:' + op);
    }
    // TODO: extract changes from message (once they come)
    this.subscriptionManager.notifyRemoteOp({ op: opString, topic, changes });

  }

  private onWebsocketClose() {
    this.connection = null;
    this.retryConnection = null;
  }
}