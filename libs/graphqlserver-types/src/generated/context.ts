import { ID } from '@decipad/backendtypes';
import { User } from './graphql-types';
import { APIGatewayProxyEventV2 } from 'aws-lambda';

export type GraphqlContext = {
  additionalHeaders: Map<string, string>;
  user?: User;
  subscriptionId?: ID;
  connectionId?: ID;
  snapshotName?: string;
  event: APIGatewayProxyEventV2;
  readingModePermission?: boolean;
};
