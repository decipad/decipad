import type { APIGatewayProxyHandlerV2 } from 'aws-lambda';
import { handler as backendDataLakeHandler } from '@decipad/backend-data-lake';
import { wrapHandler } from '../handle';

export const handler: APIGatewayProxyHandlerV2 = wrapHandler(
  backendDataLakeHandler
);
