import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import { captureException } from '@decipad/backend-trace';
import { analyticsClient } from './client';

export interface AnalyticsEvent {
  event: string;
  properties?: Record<string, unknown>;
  userId?: string;
  anonymousId?: string;
}

export const track = (
  request: APIGatewayProxyEventV2,
  event: AnalyticsEvent,
  context?: Record<string, unknown>
): Promise<void> => {
  return new Promise((resolve) => {
    const client = analyticsClient(request);
    if (client) {
      const consumeEvent = {
        ...event,
        context,
        properties: { ...event.properties, source: 'backend' },
      };
      // eslint-disable-next-line no-console
      console.log('analytics tracking', consumeEvent);
      // fire and forget
      client.track(consumeEvent, async (err) => {
        if (err) {
          // eslint-disable-next-line no-console
          console.error('Error tracking event', err);
          await captureException(err as Error);
        }
        resolve();
      });
    } else {
      resolve();
    }
  });
};
