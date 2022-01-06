import { makeClientEventsContextValue } from './ClientEventsProvider';
import { ClientEvent } from '../interfaces';

describe('useClientEvents hook', () => {
  it('subscribes, listens, emits and unsubscribes', () => {
    const { emit, subscribe } = makeClientEventsContextValue();
    const events: ClientEvent[] = [];
    const unsubscribe = subscribe((event) => {
      events.push(event);
    });
    emit({ type: 'page', url: 'http://example.com' });
    emit({ type: 'action', subject: 'bogus', action: 'bogusaction' });
    expect(events).toMatchObject([
      { type: 'page', url: 'http://example.com' },
      { type: 'action', subject: 'bogus', action: 'bogusaction' },
    ]);
    unsubscribe();
    emit({ type: 'action', subject: 'bogus', action: 'bogusaction' });
    expect(events).toHaveLength(2);
  });
});
