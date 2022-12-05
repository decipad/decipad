import { expectAuthenticated } from '@decipad/services/authentication';
import tables from '@decipad/tables';
import Boom from '@hapi/boom';
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyResultV2,
} from 'aws-lambda';
import handle from '../handle';

export const handler = handle(
  async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResultV2> => {
    const { provider } = event.pathParameters || {};
    if (!provider) {
      throw Boom.badRequest('missing provider');
    }
    const [{ user }] = await expectAuthenticated(event);
    const data = await tables();
    const key = await data.externalkeys.get({ user_id: user.id, provider });
    if (!key) {
      throw Boom.notFound(`no key for provider ${provider} and current user`);
    }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(key),
    };
  }
);
