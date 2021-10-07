import Boom from '@hapi/boom';
import arc, { HttpResponse } from '@architect/functions';
import { WSRequest } from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import { authenticate } from '@decipad/services/authentication';
import { wrapHandler } from '@decipad/services/monitor';
import { onConnect, SendFunction } from '@decipad/sync-protocol';
import { getDefined } from '@decipad/utils';
import { getSharedDoc } from '@decipad/services/shared-doc';
import { broadcast } from '../broadcast';

export const handler = wrapHandler(async function ws(
  event: WSRequest
): Promise<HttpResponse> {
  const { user, secret, token, gotFromSecProtocolHeader } = await authenticate(
    event
  );
  if (!user && !secret) {
    return {
      statusCode: 403,
    };
  }

  const connId = event.requestContext.connectionId;
  console.log(event);
  const docId = getDefined(event.queryStringParameters).doc;
  if (!docId) {
    throw Boom.notAcceptable('no doc id');
  }

  const data = await tables();
  await data.connections.put({
    id: connId,
    room: docId,
    user_id: user?.id,
    secret,
  });

  const sendPromises: Promise<void>[] = [];
  const doc = await getSharedDoc(docId, connId, broadcast);
  const send: SendFunction = (to: string, message: Uint8Array) => {
    sendPromises.push(
      arc.ws.send({
        id: to,
        payload: message,
      })
    );
  };

  onConnect(event.requestContext.connectionId, doc, send);

  const wsProtocol = gotFromSecProtocolHeader
    ? token
    : event.headers['sec-websocket-protocol'] ||
      event.headers['Sec-WebSocket-Protocol'];
  await Promise.all(sendPromises);

  return {
    statusCode: 200,
    headers: {
      'Sec-WebSocket-Protocol': getDefined(wsProtocol),
    },
  };
});
