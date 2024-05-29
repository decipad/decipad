/* eslint-disable no-console */
import type {
  AnalyticsSettings,
  IdentifyParams,
  TrackParams,
} from '@segment/analytics-node';
import { Analytics as AnalyticsClient } from '@segment/analytics-node';
import { analytics } from '@decipad/backend-config';
import type { APIGatewayProxyEventV2 } from 'aws-lambda';
import type { Callback } from '@segment/analytics-node/dist/types/app/dispatch-emit';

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

  identify(params: IdentifyParams, callback?: Callback | undefined): void {
    if (!params.traits) {
      // eslint-disable-next-line no-param-reassign
      params.traits = {};
    }
    Object.assign(params.traits, this.myRecordedProperties);
    return super.identify(params, callback);
  }
}

const clientForEvent = new WeakMap<APIGatewayProxyEventV2, MyAnalyticsClient>();

const analyticsSettings = (): AnalyticsSettings => ({
  writeKey: secretKey,
  maxEventsInBatch: 1,
  maxRetries: 1,
});

export const analyticsClient = (event: APIGatewayProxyEventV2) => {
  if (!secretKey) {
    return undefined;
  }
  let client = clientForEvent.get(event);
  if (!client) {
    const settings = analyticsSettings();
    console.log('using analytics settings', settings);
    client = new MyAnalyticsClient(settings);
    if (event && typeof event === 'object') {
      clientForEvent.set(event, client);
      client.once('deregister', () => clientForEvent.delete(event));
    }
  }
  return client;
};
