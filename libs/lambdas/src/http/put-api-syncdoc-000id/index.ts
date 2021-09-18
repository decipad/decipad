/* eslint-disable no-underscore-dangle */
import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import Automerge from 'automerge';
import arc from '@architect/functions';
import tables from '@decipad/services/tables';
import { authenticate } from '@decipad/services/authentication';
import { isAuthorized } from '@decipad/services/authorization';
import {
  get as getPadContent,
  put as putPadContent,
} from '@decipad/services/blobs/pads';
import { DocSyncRecord } from '@decipad/backendtypes';
import { decode } from '../../common/resource';
import handle from '../handle';

export const handler = handle(async (event: APIGatewayProxyEvent) => {
  const id = decode(event.pathParameters?.id);

  const { user } = await authenticate(event);
  if (!user || !(await isAuthorized(id, user, 'WRITE'))) {
    return {
      status: 403,
      body: 'Forbidden',
    };
  }

  if (!event.body) {
    return {
      status: 401,
      body: 'no body',
    };
  }

  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString()
    : event.body;

  const data = await tables();
  let changes: Automerge.Change[] | undefined;
  console.log('going to save docsync');
  await data.docsync.withLock(
    id,
    async (docSync: DocSyncRecord = { id, _version: 0 }) => {
      changes = await mergeAndSave(id, docSync._version, body);
      console.log('merged docsync for version', docSync._version + 1);
      return docSync;
    }
  );
  console.log('saved docsync');
  if (changes && changes.length > 0) {
    await publishChanges(id, changes);
  }

  return { ok: true };
});

async function mergeAndSave(
  id: string,
  previousVersion: number,
  encodedDoc: string
): Promise<Automerge.Change[]> {
  let doc = await getPadContent(id, previousVersion);
  let needsCreate = false;
  let changes: Automerge.Change[] = [];

  if (previousVersion > 0 && !doc) {
    throw new TypeError('Expected previous document version to exist');
  }

  if (!doc) {
    needsCreate = true;
    doc = encodedDoc;
  } else {
    const before = Automerge.load(doc);
    const remote = Automerge.load(encodedDoc);
    const after = Automerge.merge(before, remote);
    doc = Automerge.save(after);
    changes = Automerge.getChanges(before, after);
  }

  if (changes.length > 0 || needsCreate) {
    await putPadContent(id, previousVersion + 1, doc);
    console.log(
      `saved pad content for ${id} and version ${previousVersion + 1}`
    );
  }

  return changes;
}

async function publishChanges(id: string, changes: Automerge.Change[]) {
  if (changes.length > 0) {
    const data = await tables();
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
}
