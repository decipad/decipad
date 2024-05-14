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
      const eventListeners = this.eventListeners.get('message');
      if (eventListeners?.length) {
        eventListeners.forEach((listener) => {
          (listener as (ev: unknown) => void)({
            data: message,
          });
        });
      } else {
        throw new Error('No message event listeners');
      }
    });
  }

  // postMessage(message: unknown, transfer: Transferable[]): void;
  // postMessage(
  //   message: unknown,
  //   options?: StructuredSerializeOptions | undefined
  // ): void;
  postMessage(message: unknown): void {
    this.send(message);
  }
  // addEventListener<K extends keyof WorkerEventMap>(
  //   type: K,
  //   listener: (this: Worker, ev: WorkerEventMap[K]) => any,
  //   options?: boolean | AddEventListenerOptions | undefined
  // ): void;
  // addEventListener(
  //   type: string,
  //   listener: EventListenerOrEventListenerObject,
  //   options?: boolean | AddEventListenerOptions | undefined
  // ): void;
  addEventListener<K extends keyof WorkerEventMap>(
    type: string,
    _listener:
      | EventListenerOrEventListenerObject
      | ((this: Worker, ev: WorkerEventMap[K]) => unknown)
  ): void {
    let listener = _listener;
    const eventListeners = this.eventListeners.get(type) || [];

    if (typeof listener !== 'function') {
      listener = listener.handleEvent;
    }
    eventListeners.push(listener);
    this.eventListeners.set(type, eventListeners);
  }

  // removeEventListener<K extends keyof WorkerEventMap>(
  //   type: K,
  //   listener: (this: Worker, ev: WorkerEventMap[K]) => any,
  //   options?: boolean | EventListenerOptions | undefined
  // ): void;
  // removeEventListener(
  //   type: string,
  //   listener: EventListenerOrEventListenerObject,
  //   options?: boolean | EventListenerOptions | undefined
  // ): void;
  removeEventListener(type: string, listener: unknown): void {
    const eventListeners = this.eventListeners.get(type);
    if (eventListeners) {
      this.eventListeners.set(
        type,
        eventListeners.filter((l) => l !== listener)
      );
    }
  }

  dispatchEvent(): boolean {
    throw new Error('Method not implemented.');
  }

  terminate(): void {
    console.debug('Worker terminated');
  }
}
