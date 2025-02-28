import { Subject, Subscription } from "rxjs";

type Reporter<TEvent> = {
  onEvent: (event: TEvent) => void;
  onFlushTrigger: () => Array<EventWithTime<TEvent>>;

  onClose: () => void;
}

type EventWithTime<TEvent> = {
  time: string;
  event: TEvent;
}

type ReporterArgs<TEvent> = {
  subject?: Subject<TEvent>;
  maxEvents?: number
}

export const createReporter = <TEvent>({ subject, maxEvents }: ReporterArgs<TEvent> = {}): Reporter<TEvent> => {
  let queue: Array<EventWithTime<TEvent>> = [];

  const onEvent: Reporter<TEvent>['onEvent'] = (event) => {
    queue.push({ event, time: new Date().toISOString() });

    if (maxEvents != null && queue.length > maxEvents) {
      queue.shift();
    }
  }

  let subscription: Subscription | undefined;
  if (subject != null) {
    subscription = subject.subscribe(onEvent);
  }

  return {
    onEvent,
    onFlushTrigger() {
      const items = queue;
      queue = [];

      return items;
    },
    onClose() {
      subscription?.unsubscribe();
    },
  }
}
