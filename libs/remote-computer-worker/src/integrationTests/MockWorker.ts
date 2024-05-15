import type { Observable } from 'rxjs';
/* eslint-disable no-console */

// interface MockWorkerOptions<
//   TSubscriptionParams extends object,
//   TNotificationParams extends object
// > {
//   subscribe: (
//     params: TSubscriptionParams,
//     listener: (notificationParams: TNotificationParams) => unknown
//   ) => TUnsubscribe;
// }

let nextId = 0;

export class MockWorker implements Worker {
  private eventListeners = new Map<string, Array<unknown>>();

  private send: (message: unknown) => void;

  onmessage = null;
  onmessageerror = null;
  onerror = null;

  id = ++nextId;

  constructor(send: (message: unknown) => void, receive: Observable<unknown>) {
    this.send = send;
    receive.subscribe((message) => {
      console.log('received message', message);
      const eventListeners = this.eventListeners.get('message');
      if (eventListeners?.length) {
        eventListeners.forEach((listener) => {
          (listener as (ev: unknown) => void)({ data: message, origin: '' });
        });
      } else {
        throw new Error('No message event listeners');
      }
    });
  }

  postMessage(message: unknown) {
    console.log('postMessage', message);
    this.send(message);
  }

  addEventListener<K extends keyof WorkerEventMap>(
    type: string,
    _listener:
      | EventListenerOrEventListenerObject
      | ((this: Worker, ev: WorkerEventMap[K]) => unknown)
  ) {
    let listener = _listener;
    const eventListeners = this.eventListeners.get(type) || [];

    if (typeof listener !== 'function') {
      listener = listener.handleEvent;
    }
    eventListeners.push(listener);
    this.eventListeners.set(type, eventListeners);
  }

  removeEventListener<K extends keyof WorkerEventMap>(
    type: string,
    _listener:
      | EventListenerOrEventListenerObject
      | ((this: Worker, ev: WorkerEventMap[K]) => unknown)
  ) {
    let listener = _listener;
    const eventListeners = this.eventListeners.get(type);
    if (eventListeners) {
      if (typeof listener !== 'function') {
        listener = listener.handleEvent;
      }
      this.eventListeners.set(
        type,
        eventListeners.filter((l) => l !== listener)
      );
    }
  }

  dispatchEvent(): boolean {
    throw new Error('Method not implemented.');
  }

  terminate() {
    console.debug('Worker terminated');
  }
}
