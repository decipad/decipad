import { Buffer } from 'buffer';
import Boom from '@hapi/boom';
import { HttpResponse } from '@architect/functions';
import { WSRequest } from '@decipad/backendtypes';
import { wrapHandler } from '@decipad/services/monitor';
import { onMessage } from '@decipad/sync-connection-lambdas';

export const handler = wrapHandler(async function ws(
  event: WSRequest
): Promise<HttpResponse> {
  const connId = event.requestContext.connectionId;
  if (!event.body) {
    throw Boom.badRequest();
  }

  const message = Buffer.from(event.body, 'base64');
  console.log('%j got message', connId, message);
  return onMessage(connId, message);
});
