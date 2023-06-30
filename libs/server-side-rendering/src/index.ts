/* eslint-disable no-console */
// eslint-disable-next-line import/no-extraneous-dependencies
import Boom from '@hapi/boom';
import { APIGatewayProxyEventV2, Callback, Context } from 'aws-lambda';
import { renderNotebook } from './renderNotebook';
import { handle } from './handle';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Handler } from './types';
import { baseUrlFromReq } from './utils/baseUrlFromReq';
import { loadManifest } from './utils/loadManifest';
import { sessionFromReq } from './utils/sessionFromReq';

const handler: Handler = handle(async (req) => {
  const notebookId = (req.pathParameters ?? {}).notebookid;
  if (!notebookId) {
    throw Boom.badRequest('no notebook id');
  }

  const [manifest, session] = await Promise.all([
    loadManifest(req),
    sessionFromReq(req),
  ]);
  // eslint-disable-next-line no-console
  console.debug('RENDER STARTED');
  const start = Date.now();
  const body = await renderNotebook({
    jsEntryPoint: manifest.files['main.js'],
    baseUrl: baseUrlFromReq(req),
    notebookId,
    cookies: req.cookies ?? [],
    session,
  });
  const elapsed = Date.now() - start;
  // eslint-disable-next-line no-console
  console.log(`RENDER FINISHED in ${elapsed}ms`);
  return {
    statusCode: 200,
    body,
    headers: {
      'content-type': 'text/html',
    },
  };
});

interface MyGlobal {
  __handleParams: {
    request: APIGatewayProxyEventV2;
    context: Context;
    callback: Callback;
  };
}

myexports.remoteHandler = async (
  request: APIGatewayProxyEventV2,
  context: Context,
  callback: Callback
) => {
  console.log('executing remote handler');
  // eslint-disable-next-line no-underscore-dangle
  return handler(request, context, callback);
};
