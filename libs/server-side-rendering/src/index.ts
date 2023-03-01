// eslint-disable-next-line import/no-extraneous-dependencies
import Boom from '@hapi/boom';
import { handle } from './handle';
// eslint-disable-next-line import/no-extraneous-dependencies
import { renderNotebook } from './renderNotebook';
import { Handler } from './types';
import { baseUrlFromReq } from './utils/baseUrlFromReq';
import { loadManifest } from './utils/loadManifest';
import { sessionFromReq } from './utils/sessionFromReq';

export const handler: Handler = handle(async (req) => {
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
});
