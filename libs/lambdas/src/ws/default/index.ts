import Boom from '@hapi/boom';
import { HttpResponse } from '@architect/functions';
import { applyUpdate } from 'yjs';
import { WSRequest } from '@decipad/backendtypes';
import { wrapHandler } from '@decipad/services/monitor';
import { getDefined } from '@decipad/utils';
import { getSharedDoc, saveSharedDoc } from '@decipad/services/shared-doc';
import { broadcast } from '../broadcast';

export const handler = wrapHandler(async function ws(
  event: WSRequest
): Promise<HttpResponse> {
  const connId = event.requestContext.connectionId;
  if (!event.body) {
    return {
      statusCode: 401,
      body: 'need a body',
    };
  }

  const docId = getDefined(event.queryStringParameters).doc;
  if (!docId) {
    throw Boom.notAcceptable('no doc id');
  }

  const doc = await getSharedDoc(docId, connId, broadcast);
  applyUpdate(doc, Buffer.from(event.body, 'base64'));
  await saveSharedDoc(docId, doc);

  return { statusCode: 200 };
});
