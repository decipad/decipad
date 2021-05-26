'use strict';

const arc = require('@architect/functions');
require('graphql');
const { gql, makeExecutableSchema } = require('apollo-server-lambda');
const tables = require('@architect/shared/tables');
const { nanoid } = require('nanoid');
const { isAuthorized } = require('@architect/shared/authorization');
const { makeServer } = require('graphql-ws');
const createSchema = require('@architect/shared/graphql/schema');
const graphqlResolvers = require('@architect/shared/graphql/resolvers');

exports.handler = async function ws(event) {
  const [op, args] = JSON.parse(event.body);

  const connId = event.requestContext.connectionId;

  if (op === 'gql') {
    const { statusCode, body } = await handleGraphql(connId, args);
    if (body) {
      await arc.ws.send({
        id: connId,
        payload: body,
      });
    }
    return { statusCode };
  }

  return await handleCollab(connId, op, args);
};

async function handleGraphql(connId, args) {
  const data = await tables();
  const connection = await data.connections.get({
    id: connId,
  });
  if (!connection) {
    return { statusCode: 403 };
  }

  const user = await data.users.get({ id: connection.user_id });
  if (!user) {
    return { statusCode: 403 };
  }

  const schema = createSchema({ gql, makeExecutableSchema });
  const context = createContext(user, connId, args);
  const roots = graphqlResolvers;

  const server = makeServer({
    schema,
    context,
    roots,
  });

  return new Promise((resolve) => {
    const websocket = makeWebsocket();
    server.opened(websocket, context);

    function makeWebsocket() {
      return {
        protocol: 'graphql-transport-ws',
        async send(message) {
          const m = JSON.parse(message);
          if (m.type === 'complete') {
            // ignore complete messages, as pub-sub is longer-lived
            //   than the current process.
            return;
          }
          if (m.type === 'connection_ack') {
            if (connection.gqlstate !== 'acknowledged') {
              connection.gqlstate = 'acknowledged';
              await data.connections.put(connection);

              resolve({
                statusCode: 200,
                body: { o: 'g', d: message },
              });
            }
          } else {
            return resolve({
              statusCode: 200,
              body: { o: 'g', d: message },
            });
          }
        },
        async close(code, reason) {
          console.error(
            'graphql server asked to close websocket because',
            code,
            reason
          );
          resolve({
            statusCode: 500,
          });
        },
        async onMessage(cb) {
          if (connection.gqlstate === 'acknowledged') {
            // Sending connection init because already acknowledged.
            // We have to set the server into the same state
            //   as it was after receiving the connection_init message.
            await cb({ type: 'connection_init' });
          }
          cb(args);
        },
      };
    }
  });
}

function createContext(user, connectionId, message) {
  delete user.secret;
  return (_conn, message) => {
    return { user, subscriptionId: message.id, connectionId, message };
  };
}

async function handleCollab(connId, op, args) {
  const data = await tables();
  const connection = await data.connections.get({
    id: connId,
  });
  if (!connection) {
    return { statusCode: 403 };
  }

  const topic = args;
  if (!(await isAuthorized(topic, { id: connection.user_id }))) {
    // The user is not autorized, but don't close the connection
    // He won't be able to fetch the resource through HTTP anyway
    return { statusCode: 200 };
  }

  switch (op) {
    case 'subscribe':
      {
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
      }
      break;

    case 'unsubscribe':
      {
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
      }
      break;

    default:
      console.error(`Unknown operation ${op}`);
      return { statusCode: 400 };
  }

  return { statusCode: 200 };
}
