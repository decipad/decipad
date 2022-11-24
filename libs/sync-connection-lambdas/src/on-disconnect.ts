import { Doc as YDoc } from 'yjs';
import Boom from '@hapi/boom';
import tables from '@decipad/tables';
import { DynamodbPersistence } from '@decipad/y-dynamodb';
import { LambdaWebsocketProvider } from '@decipad/y-lambdawebsocket';
import { getDefined } from '@decipad/utils';
import { APIGatewayProxyResultV2 } from 'aws-lambda';

export async function onDisconnect(
  connId: string
): Promise<APIGatewayProxyResultV2> {
  const data = await tables();
  const conn = await data.connections.get({ id: connId });
  if (!conn) {
    throw Boom.resourceGone();
  }

  await data.connections.delete({ id: connId });

  const resource = getDefined(conn.room, 'no room in connection');
  const doc = new YDoc();

  if (conn.client_id) {
    doc.clientID = conn.client_id;
  }
  const persistence = new DynamodbPersistence(resource, doc);
  const comms = new LambdaWebsocketProvider(resource, connId, doc);
  await persistence.flush();

  await comms.onClose();

  await comms.flush();
  await persistence.flush();

  persistence.destroy();
  comms.destroy();
  doc.destroy();

  return { statusCode: 200 };
}
