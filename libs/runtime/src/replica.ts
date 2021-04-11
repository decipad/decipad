import { Doc } from 'automerge';
import Automerge from 'automerge';
import { Observable, Subject, BehaviorSubject, Subscription, Observer } from 'rxjs';

function createReplica<T>(
  name: string,
  userId: string,
  actorId: string,
  initialValue: T | null = null
): Replica<T> {
  let doc: null | Doc<{ value: T }> = null;
  let refCount = 0;
  const observable = new Subject<AsyncSubject<T>>();
  const subscriptionCountObservable = new BehaviorSubject<number>(0)
  let needsFlush = false;

  const subscribe = observable.subscribe;
  observable.subscribe = (observer: any) => {
    refCount++;
    subscriptionCountObservable.next(refCount)

    const subscription = subscribe.call(
      observable,
      observer as Partial<Observer<AsyncSubject<T>>> | ((value: T) => void)
    );
    const unsubscribe = subscription.unsubscribe;
    let unsubscribed = false;
    subscription.unsubscribe = () => {
      if (unsubscribed) {
        return;
      }
      unsubscribed = true;
      unsubscribe.call(subscription);
      flush();
      refCount--;
      subscriptionCountObservable.next(refCount)
      if (refCount === 0) {
        doc = null;
      }
    };

    observable.next({ loading: true, error: null, data: null });

    try {
      doc = getDoc();
      observable.next({ loading: false, data: doc.value as T, error: null });
    } catch (err) {
      observable.next({ loading: false, error: err, data: null });
      observable.complete();
    }

    return subscription as Subscription;
  };

  return {
    mutate,
    observable,
    flush,
    remove,
    getValue,
    stop,
    isActive,
    subscriptionCountObservable
  };

  function mutate(fn: (doc: T) => void | T): T | null {
    const ldoc = getDoc();
    doc = Automerge.change(ldoc, (doc) => {
      const value = fn(doc.value as T);
      if (value !== undefined) {
        doc.value = value as T;
      }
      return doc;
    });
    needsFlush = true;
    observable.next({ loading: false, error: null, data: doc.value as T });
    return doc === null ? null : doc.value as T
  }

  function flush(): Promise<void> {
    return new Promise((resolve) => {
      if (!needsFlush) {
        return resolve();
      }
      if (!doc) {
        return resolve();
      }
      window.localStorage.setItem(key(), Automerge.save(doc));
      needsFlush = false;
      resolve();
    });
  }

  function stop() {
    observable.complete();
    subscriptionCountObservable.complete();
  }

  function remove(): Promise<void> {
    return new Promise((resolve) => {
      window.localStorage.removeItem(key());
      observable.next({ loading: false, error: null, data: null})
      observable.complete();
      resolve();
    });
  }

  function getValue(): T {
    return getDoc().value as T;
  }

  function loadDoc() {
    const str = window.localStorage.getItem(key());
    if (str) {
      doc = Automerge.load(str, actorId);
    } else {
      doc = Automerge.from({ value: initialValue }, actorId) as Doc<{ value: T }>;
    }
  }

  function getDoc(): Doc<{ value: T }> {
    if (doc === null) {
      loadDoc();
    }
    if (doc === null) {
      throw new Error('doc should exist');
    }

    return doc;
  }

  function key(): string {
    return `${userId}:${name}`;
  }

  function isActive(): boolean {
    return doc !== null;
  }
}

interface Replica<T> {
  mutate: (fn: (doc: T) => void | T) => T | null;
  observable: Observable<AsyncSubject<T>>;
  flush: () => Promise<void>;
  remove: () => Promise<void>;
  getValue: () => T;
  stop: () => void;
  isActive: () => boolean;
  subscriptionCountObservable: Observable<number>
}

export { createReplica, Replica };
