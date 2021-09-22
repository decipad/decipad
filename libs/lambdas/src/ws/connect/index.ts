import arc, { HttpResponse } from '@architect/functions';
import { WSRequest } from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import { authenticate } from '@decipad/services/authentication';
import { wrapHandler } from '@decipad/services/monitor';
import { onConnect, SendFunction } from '@decipad/sync-protocol';
import { getDefined } from '@decipad/utils';
import { getSharedDoc } from '@decipad/services/shared-doc';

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

  const data = await tables();
  await data.connections.put({
    id: event.requestContext.connectionId,
    user_id: user?.id,
    secret,
  });

  const sendPromises: Promise<void>[] = [];
  const doc = await getSharedDoc(event.rawPath);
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
