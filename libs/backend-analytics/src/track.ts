/* eslint-disable no-console */
import AnalyticsClient from 'analytics-node';
import { analytics } from '@decipad/config';

const { secretKey } = analytics();
const client =
  secretKey && new AnalyticsClient(secretKey, { flushAt: 1, enable: true });

export interface AnalyticsEvent {
  event: string;
  userId?: string;
  anonymousUserId?: string | null | undefined;
  properties?: Record<string, string | boolean | undefined | null>;
}

export const track = (event: AnalyticsEvent, context?: unknown): void => {
  if (client) {
    const consumeEvent = {
      ...event,
      anonymousId: event.userId ? undefined : event.anonymousUserId || 'guest',
      context,
      properties: { ...event.properties, source: 'backend' },
    };
    // eslint-disable-next-line no-console
    console.log('analytics tracking', consumeEvent);
    client.track(consumeEvent, (err) => {
      if (err) {
        console.error('Error tracking event:', err);
      } else {
        console.log('Tracked successfully');
      }
    });
  }
};
