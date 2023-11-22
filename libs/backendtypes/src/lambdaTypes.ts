import type {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyStructuredResultV2,
} from 'aws-lambda';
import { type UserRecord } from './dataTypes';

export type Handler = (
  req: APIGatewayProxyEvent,
  user?: UserRecord
) => Promise<APIGatewayProxyStructuredResultV2 | string | undefined | void>;
