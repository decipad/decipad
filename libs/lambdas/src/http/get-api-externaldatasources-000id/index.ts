import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import { HttpResponse } from '@architect/functions';
import { authenticate } from '@decipad/services/authentication';
import handle from '../handle';

export const handler = handle(
  async (event: APIGatewayProxyEvent): Promise<HttpResponse> => {
    const { user } = await authenticate(event);

    if (!user) {
      return {
        statusCode: 401,
        body: 'Needs authentication',
      };
    }

    return {
      statusCode: 401,
      body: 'Needs authentication',
    };
  }
);
