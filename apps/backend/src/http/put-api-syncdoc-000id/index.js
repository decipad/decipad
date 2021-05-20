const handle = require('@architect/shared/handle');
let NextAuthJWT = require('next-auth/jwt');
const arc = require('@architect/functions');
const Automerge = require('automerge');
const tables = require('@architect/shared/tables');
const auth = require('@architect/shared/auth');

exports.handler = handle(async (event) => {
  const id = event.pathParameters.id;
  const { user } = await auth(event, { NextAuthJWT });
  if (!user) {
    return {
      status: 403,
      body: 'Forbidden',
    };
  }

  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString()
    : event.body;
  const data = await tables();
  let doc = await data.syncdoc.get({ id });
  let needsCreate = false;

  if (!doc) {
    doc = {
      id,
      latest: body,
    };
    needsCreate = true;
  }
  const before = Automerge.load(doc.latest);
  const remote = Automerge.load(body);
  const after = Automerge.merge(before, remote);
  doc.latest = Automerge.save(after);

  const changes = Automerge.getChanges(before, after);

  if (changes.length > 0) {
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
  } else if (needsCreate) {
    await data.syncdoc.put(doc);
  }

  return { ok: true };
});
