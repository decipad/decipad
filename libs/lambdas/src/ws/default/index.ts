import { nanoid } from 'nanoid';
import { makeServer } from 'graphql-ws';
import arc, { HttpResponse } from '@architect/functions';
import { WSRequest, UserWithSecret } from '@decipad/backendtypes';
import tables from '@decipad/services/tables';
import { isAuthorized } from '@decipad/services/authorization';
import { wrapHandler } from '@decipad/services/monitor';
import createSchema from '@decipad/graphqlserver/schema';
import graphqlResolvers from '@decipad/graphqlserver/resolvers';

const schema = createSchema();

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
  const message = JSON.parse(event.body);
  const [op, args] = message;
  return handleCollab(connId, op, args);
});

function createContext(user: UserWithSecret, connectionId: string) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { secret: _, ...userWithoutSecret } = user;
  return (_conn: any, message: { id: string }) => {
    return {
      user: userWithoutSecret,
      subscriptionId: message.id,
      connectionId,
    };
  };
}

async function handleCollab(
  connId: string,
  op: 'subscribe' | 'unsubscribe',
  args: any
): Promise<HttpResponse> {
  const data = await tables();
  const connection = await data.connections.get({
    id: connId,
  });
  if (!connection) {
    return { statusCode: 403 };
  }

  const topic = args as string;

  if (
    !(await isAuthorized({
      resource: topic,
      secret: connection.secret,
      user: connection.user_id ? { id: connection.user_id } : undefined,
      permissionType: 'READ',
    }))
  ) {
    // The user is not autorized, but don't close the connection
    // He won't be able to fetch the resource through HTTP anyway
    return { statusCode: 200 };
  }

  switch (op) {
    case 'subscribe':
      await data.collabs.put({
        id: nanoid(),
        room: topic,
        user_id: connection.user_id,
        conn: connId,
      });

      await arc.ws.send({
        id: connId,
        payload: { o: 's', t: topic },
      });

      break;

    case 'unsubscribe':
      const collabs = await data.collabs.query({
        IndexName: 'conn-index',
        KeyConditionExpression: 'conn = :conn',
        ExpressionAttributeValues: {
          ':conn': connId,
        },
      });

      for (const collab of collabs.Items) {
        if (collab.room === topic) {
          await data.collabs.delete({ id: collab.id });
        }
      }

      await arc.ws.send({
        id: connId,
        payload: { o: 'u', t: topic },
      });

      break;

    default:
      console.error(`Unknown operation ${op}`);
      return { statusCode: 400 };
  }

  return { statusCode: 200 };
}
