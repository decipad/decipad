import type { TUnsubscribe } from '../worker/createWorkerWorker';
import { createWorkerWorker } from '../worker/createWorkerWorker';
/* eslint-disable no-console */

interface MockWorkerOptions<
  TSubscriptionParams extends object,
  TNotificationParams extends object
> {
  subscribe: (
    params: TSubscriptionParams,
    listener: (notificationParams: TNotificationParams) => unknown
  ) => TUnsubscribe;
}

export class MockWorker<
  TSubscriptionParams extends object,
  TNotificationParams extends object
> implements Worker
{
  private eventListeners = new Map<string, Array<unknown>>();

  onmessage = null;
  onmessageerror = null;
  onerror = null;

  constructor({
    subscribe,
  }: MockWorkerOptions<TSubscriptionParams, TNotificationParams>) {
    createWorkerWorker({
      postMessage: this.postMessage.bind(this),
      readMessages: (cb) => {
        this.addEventListener('message', cb);
        return () => this.removeEventListener('message', cb);
      },
      subscribe,
    });
  }

  // postMessage(message: unknown, transfer: Transferable[]): void;
  // postMessage(
  //   message: unknown,
  //   options?: StructuredSerializeOptions | undefined
  // ): void;
  postMessage(message: unknown): void {
    const eventType = 'message';
    const eventListeners = this.eventListeners.get(eventType);
    if (eventListeners) {
      eventListeners.forEach((listener) => {
        if (typeof listener === 'function') {
          listener({ data: message });
        }
      });
    }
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
  addEventListener(type: string, listener: unknown): void {
    const eventListeners = this.eventListeners.get(type) || [];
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
