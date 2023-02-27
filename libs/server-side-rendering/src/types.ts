/* eslint-disable import/no-extraneous-dependencies */
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyStructuredResultV2,
} from 'aws-lambda';

export type Request = APIGatewayProxyEvent;
export type Response =
  | APIGatewayProxyStructuredResultV2
  | string
  | undefined
  | void;

export type Handler = (req: Request) => void | Promise<Response>;
