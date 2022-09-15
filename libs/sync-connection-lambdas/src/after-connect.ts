import { applyUpdate, Doc as YDoc } from 'yjs';
import Boom from '@hapi/boom';
import { HttpResponse, ws } from '@architect/functions';
import tables from '@decipad/tables';
import { getDefined } from '@decipad/utils';
import * as syncProtocol from 'y-protocols/sync';
import * as encoding from 'lib0/encoding';
import { getResource } from './getResource';

const messageSync = 0;

export interface AfterConnectPayload {
  connectionId: string;
  resource: string;
}

export async function afterConnect({
  connectionId,
}: AfterConnectPayload): Promise<HttpResponse> {
  const data = await tables();
  const conn = await data.connections.get({ id: connectionId });
  if (!conn) {
    throw Boom.resourceGone();
  }
  const resource = getDefined(conn.room, 'no room in connection');
  const content = await getResource(resource);

  const doc = new YDoc();
  applyUpdate(doc, content);

  const encoder = encoding.createEncoder();
  encoding.writeVarUint(encoder, messageSync);
  syncProtocol.writeSyncStep1(encoder, doc);
  const payload = Buffer.from(encoding.toUint8Array(encoder)).toString(
    'base64'
  );

  await ws.send({ id: connectionId, payload });
  return { statusCode: 200 };
}
