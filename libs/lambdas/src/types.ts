import {
  APIGatewayProxyEventV2WithRequestContext,
  APIGatewayProxyEventV2,
} from 'aws-lambda';

export * from '@decipad/backendtypes';

export type EventType = APIGatewayProxyEventV2WithRequestContext<{
  connectionId: string;
}> &
  APIGatewayProxyEventV2;
