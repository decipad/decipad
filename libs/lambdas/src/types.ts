import {
  APIGatewayProxyEventV2WithRequestContext,
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
} from 'aws-lambda';

export * from '@decipad/backendtypes';

export type EventType = APIGatewayProxyEventV2WithRequestContext<{
  connectionId: string;
}> &
  APIGatewayProxyEvent;
