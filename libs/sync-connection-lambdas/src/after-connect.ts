import { Doc as YDoc } from 'yjs';
import { APIGatewayProxyResultV2 } from 'aws-lambda';
import tables from '@decipad/tables';
import { DynamodbPersistence } from '@decipad/y-dynamodb';
import { LambdaWebsocketProvider } from '@decipad/y-lambdawebsocket';
import { getDefined, timeout } from '@decipad/utils';

export interface AfterConnectPayload {
  connectionId: string;
  resource: string;
}

export async function afterConnect({
  connectionId,
}: AfterConnectPayload): Promise<APIGatewayProxyResultV2> {
  const data = await tables();
  const conn = await data.connections.get({ id: connectionId });
  if (!conn) {
    return { statusCode: 410 };
  }
  const resource = getDefined(conn.room, 'no room in connection');
  const doc = new YDoc();
  if (conn.client_id) {
    doc.clientID = conn.client_id;
  }

  const user = await data.users.get({ id: getDefined(conn.user_id) });
  if (!user) {
    return { statusCode: 410 };
  }

  const persistence = new DynamodbPersistence(resource, doc);
  const comms = new LambdaWebsocketProvider(resource, connectionId, doc);
  await persistence.flush();

  await comms.onOpen(user);

  await comms.flush();
  await persistence.flush();

  await timeout(1000);

  return { statusCode: 200 };
}
