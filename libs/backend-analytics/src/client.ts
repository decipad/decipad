/* eslint-disable no-console */
import {
  Analytics as AnalyticsClient,
  TrackParams,
} from '@segment/analytics-node';
import { analytics } from '@decipad/backend-config';

const { secretKey } = analytics();

type MyTrackParams = Omit<TrackParams, 'userId' | 'anonymousId'> & {
  userId?: string;
  anonymousId?: string;
};

type MyIdentify =
  | { userId: string; anonymousId?: undefined }
  | { userId?: undefined; anonymousId: string };

class MyAnalyticsClient extends AnalyticsClient {
  private myRecordedProperties: Record<string, string> = {};

  public recordProperty(key: string, value: string) {
    this.myRecordedProperties[key] = value;
  }

  private myRecordedIdentify: MyIdentify = { anonymousId: 'unknown' };

  public myIdentify(identify: MyIdentify) {
    this.myRecordedIdentify = identify;
  }

  track(message: MyTrackParams, callback?: (err?: unknown) => unknown) {
    if (!message.properties) {
      // eslint-disable-next-line no-param-reassign
      message.properties = {};
    }
    Object.assign(message, this.myRecordedIdentify);
    Object.assign(message.properties, this.myRecordedProperties);
    super.track(message as TrackParams, callback);
  }
}

export const analyticsClient = () =>
  secretKey ? new MyAnalyticsClient({ writeKey: secretKey }) : undefined;
