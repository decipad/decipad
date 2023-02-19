import Boom from '@hapi/boom';
// eslint-disable-next-line import/no-extraneous-dependencies
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyStructuredResultV2,
} from 'aws-lambda';
import { debug } from './debug';
import { renderNotebook } from './renderNotebook';
import { sessionFromReq } from './utils/sessionFromReq';

type Handler = (
  req: APIGatewayProxyEvent
) => Promise<APIGatewayProxyStructuredResultV2 | string | undefined | void>;

export const handler: Handler = async (req) => {
  const notebookId = (req.pathParameters ?? {}).notebookid;
  if (!notebookId) {
    throw Boom.badRequest('no notebook id');
  }

  const session = await sessionFromReq(req);
  debug('SSR session:', session);
  const body = await renderNotebook({
    notebookId,
    cookies: req.cookies ?? [],
    session,
  });
  debug('RESULT BODY:', body);
  return {
    statusCode: 200,
    body,
    headers: {
      'content-type': 'text/html',
    },
  };
};
