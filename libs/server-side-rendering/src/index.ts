import Boom from '@hapi/boom';
// eslint-disable-next-line import/no-extraneous-dependencies
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyStructuredResultV2,
} from 'aws-lambda';
import { renderNotebook } from './renderNotebook';

type Handler = (
  req: APIGatewayProxyEvent
) => Promise<APIGatewayProxyStructuredResultV2 | string | undefined | void>;

export const handler: Handler = async (req) => {
  const notebookId = (req.pathParameters ?? {}).notebookid;
  if (!notebookId) {
    throw Boom.badRequest('no notebook id');
  }
  return {
    statusCode: 200,
    body: await renderNotebook({ notebookId, cookies: req.cookies ?? [] }),
    headers: {
      'content-type': 'text/html',
    },
  };
};
