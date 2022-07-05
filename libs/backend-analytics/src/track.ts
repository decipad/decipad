import AnalyticsClient from 'analytics-node';
import { analytics } from '@decipad/config';

const { secretKey } = analytics();
const client = secretKey && new AnalyticsClient(secretKey);

export interface AnalyticsEvent {
  event: string;
  userId?: string;
  anonymousUserId?: string | null | undefined;
  properties?: Record<string, string | boolean | undefined | null>;
}

export const track = (event: AnalyticsEvent, context?: unknown): void => {
  if (client) {
    client.track({
      ...event,
      anonymousId: event.userId ? undefined : event.anonymousUserId || 'guest',
      context,
      properties: { ...event.properties, source: 'backend' },
    });
  }
};
