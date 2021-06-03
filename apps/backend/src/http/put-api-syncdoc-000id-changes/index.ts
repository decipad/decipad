import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import handle from '@architect/shared/handle';
import arc from '@architect/functions';
import Automerge from 'automerge';
import tables from '@architect/shared/tables';
import auth from '@architect/shared/auth';
import { isAuthorized } from '@architect/shared/authorization';
import { decode } from '@architect/shared/resource';

export const handler = handle(async (event: APIGatewayProxyEvent) => {
  const id = decode(event.pathParameters?.id);
  const { user } = await auth(event);

  if (!user || !(await isAuthorized(id, user, 'WRITE'))) {
    return {
      status: 403,
      body: 'Forbidden',
    };
  }

  const data = await tables();
  let doc = await data.syncdoc.get({ id });

  if (!doc) {
    return {
      statusCode: 404,
    };
  }
  const before = Automerge.load(doc.latest);

  if (!event.body) {
    return {
      statusCode: 401,
      body: 'Need some changes',
    }
  }
  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString()
    : event.body;

  const changes = JSON.parse(body);
  if (changes.length > 0) {
    const after = Automerge.applyChanges(before, changes);
    doc.latest = Automerge.save(after);

    await data.syncdoc.put(doc);

    // Notify room

    const collabs = await data.collabs.query({
      IndexName: 'room-index',
      KeyConditionExpression: 'room = :room',
      ExpressionAttributeValues: {
        ':room': id,
      },
    });

    for (const collab of collabs.Items) {
      try {
        await arc.ws.send({
          id: collab.conn,
          payload: { o: 'c', t: id, c: changes },
        });
      } catch (err) {
        console.error(err);
      }
    }
  }

  return { ok: true };
});
