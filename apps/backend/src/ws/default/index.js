'use strict';

const arc = require('@architect/functions');
require('graphql');
const { gql, makeExecutableSchema } = require('apollo-server-lambda');
const NextAuthJWT = require('next-auth/jwt');
const tables = require('@architect/shared/tables');
const { nanoid } = require('nanoid');
const { isAuthorized } = require('@architect/shared/authorization');
const { makeServer } = require('graphql-ws');
const createSchema = require('@architect/shared/graphql/schema');
const createContext = require('@architect/shared/graphql/context');
const graphqlResolvers = require('@architect/shared/graphql/resolvers');

exports.handler = async function ws(event) {
  console.log('ws message', event);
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

  console.log('CONNECTION:', connection);

  const schema = createSchema({ gql, makeExecutableSchema });
  const context = createContext({ NextAuthJWT });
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
          console.log('WS: SENDING', message);
          const m = JSON.parse(message);
          if (m.type === 'connection_ack') {
            if (connection.gqlstate !== 'acknowledged') {
              console.log('UPDATING connection');
              connection.gqlstate = 'acknowledged';
              await data.connections.put(connection);

              resolve({
                statusCode: 200,
                body: { o: 'g', d: message },
              });
            } else {
              resolve({
                statusCode: 200,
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
          console.trace(
            'graphql server asked to close websocket because',
            code,
            reason
          );
          resolve({
            statusCode: 500,
          });
        },
        onMessage(cb) {
          if (connection.gqlstate === 'acknowledged') {
            console.log(
              '**** SENDING connection init because already acknowledged'
            );
            cb({ type: 'connection_init' });
          }
          setTimeout(() => cb(args), 500);
          // Promise.resolve().then(() => );
        },
      };
    }
  });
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
