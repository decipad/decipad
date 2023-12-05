/* eslint-disable no-console */
import AnalyticsClient, { AnalyticsNode } from 'analytics-node';
import { analytics } from '@decipad/backend-config';

const { secretKey } = analytics();

class MyAnalyticsClient extends AnalyticsClient {
  private myRecordedProperties: Record<string, string> = {};

  public recordProperty(key: string, value: string) {
    this.myRecordedProperties[key] = value;
  }
  track(
    message: AnalyticsNode.Identity & {
      event: string;
      properties?: Record<string, unknown>;
      timestamp?: Date | undefined;
      context?: Record<string, unknown>;
      integrations?: AnalyticsNode.Integrations | undefined;
    },
    callback?: ((err: Error) => void) | undefined
  ): AnalyticsClient {
    if (!message.properties) {
      // eslint-disable-next-line no-param-reassign
      message.properties = {};
    }
    Object.assign(message.properties, this.myRecordedProperties);
    return super.track(message, callback);
  }
}

export const analyticsClient = () =>
  secretKey
    ? new MyAnalyticsClient(secretKey, { flushAt: 1, enable: true })
    : undefined;
