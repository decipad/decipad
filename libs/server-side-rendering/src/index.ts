// eslint-disable-next-line import/no-extraneous-dependencies
import Boom from '@hapi/boom';
// eslint-disable-next-line import/no-extraneous-dependencies
import {
  APIGatewayProxyEventV2 as APIGatewayProxyEvent,
  APIGatewayProxyStructuredResultV2,
} from 'aws-lambda';
import { renderNotebook } from './renderNotebook';
import { baseUrlFromReq } from './utils/baseUrlFromReq';
import { loadManifest } from './utils/loadManifest';
import { sessionFromReq } from './utils/sessionFromReq';

type Handler = (
  req: APIGatewayProxyEvent
) => Promise<APIGatewayProxyStructuredResultV2 | string | undefined | void>;

export const handler: Handler = async (req) => {
  const notebookId = (req.pathParameters ?? {}).notebookid;
  if (!notebookId) {
    throw Boom.badRequest('no notebook id');
  }

  const [manifest, session] = await Promise.all([
    loadManifest(req),
    sessionFromReq(req),
  ]);
  const body = await renderNotebook({
    jsEntryPoint: manifest.files['main.js'],
    swEntryPoint: manifest.files['register-service-worker.js'],
    baseUrl: baseUrlFromReq(req),
    notebookId,
    cookies: req.cookies ?? [],
    session,
  });
  return {
    statusCode: 200,
    body,
    headers: {
      'content-type': 'text/html',
    },
  };
};
