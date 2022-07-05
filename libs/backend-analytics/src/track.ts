/* eslint-disable no-console */
import AnalyticsClient from 'analytics-node';
import { nanoid } from 'nanoid';
import { analytics } from '@decipad/config';

const { secretKey } = analytics();
const client =
  secretKey && new AnalyticsClient(secretKey, { flushAt: 1, enable: true });

export interface AnalyticsEvent {
  event: string;
  userId?: string;
  properties?: Record<string, string | boolean | undefined | null>;
}

export const track = (
  event: AnalyticsEvent,
  context?: unknown
): Promise<void> | void => {
  if (client) {
    const consumeEvent = {
      ...event,
      anonymousId: nanoid(),
      context,
      properties: { ...event.properties, source: 'backend' },
    };
    // eslint-disable-next-line no-console
    console.log('analytics tracking', consumeEvent);
    return new Promise((resolve) => {
      client.track(consumeEvent, (err) => {
        if (err) {
          console.error('Error tracking event:', err);
        } else {
          console.log('Tracked successfully');
        }
        resolve();
      });
    });
  }
};
