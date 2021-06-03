import tables from '@architect/shared/tables';
import auth from '@architect/shared/auth';

export const handler = async function ws(event: WSRequest) {
  const { user, token, gotFromSecProtocolHeader } = await auth(event);
  if (!user) {
    return {
      statusCode: 403,
    };
  }

  const data = await tables();
  await data.connections.put({
    id: event.requestContext.connectionId,
    user_id: user.id,
  });

  const reply = {
    statusCode: 200,
    headers: {
      'Sec-WebSocket-Protocol': gotFromSecProtocolHeader
        ? token
        : event.headers['sec-websocket-protocol'] ||
          event.headers['Sec-WebSocket-Protocol'],
    },
  };

  return reply;
};
