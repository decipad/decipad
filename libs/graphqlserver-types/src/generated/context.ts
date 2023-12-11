import { User } from './graphql-types';
import { APIGatewayProxyEventV2 } from 'aws-lambda';

type ID = string;

export type GraphqlContext = {
  additionalHeaders: Map<string, string>;
  user?: User;
  subscriptionId?: ID;
  connectionId?: ID;
  snapshotName?: string;
  event: APIGatewayProxyEventV2;
  readingModePermission?: boolean;
};
