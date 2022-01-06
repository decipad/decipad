import { makeClientEventsContextValue } from './ClientEventsProvider';
import { ClientEvent } from '../interfaces';

describe('useClientEvents hook', () => {
  it('subscribes, listens, emits and unsubscribes', () => {
    const { emit, subscribe } = makeClientEventsContextValue();
    const events: ClientEvent[] = [];
    const unsubscribe = subscribe((event) => {
      events.push(event);
    });
    emit({ type: 'page', category: 'category', url: 'http://example.com' });
    emit({ type: 'action', action: 'bogusaction' });
    expect(events).toMatchObject([
      { type: 'page', category: 'category', url: 'http://example.com' },
      { type: 'action', action: 'bogusaction' },
    ]);
    unsubscribe();
    emit({ type: 'action', action: 'bogusaction' });
    expect(events).toHaveLength(2);
  });
});
