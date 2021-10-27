import { HttpResponse } from '@architect/functions';
import { WSRequest } from '@decipad/backendtypes';
import { wrapHandler } from '@decipad/services/monitor';
import { onMessage } from '@decipad/sync-connection-lambdas';

export const handler = wrapHandler(async function ws(
  event: WSRequest
): Promise<HttpResponse> {
  const connId = event.requestContext.connectionId;
  console.log('connId:', connId);
  if (!event.body) {
    return {
      statusCode: 401,
      body: 'need a body',
    };
  }

  const message = Buffer.from(event.body, 'base64');
  return onMessage(connId, message);
});
