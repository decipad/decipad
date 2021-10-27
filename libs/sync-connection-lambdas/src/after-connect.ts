import { HttpResponse } from '@architect/functions';
import { onConnect } from '@decipad/sync-protocol';
import { getSharedDoc, saveSharedDoc } from '@decipad/services/shared-doc';
import { send } from './send';
import { broadcast } from './broadcast';

export async function afterConnect({
  connectionId,
  resource,
}: {
  connectionId: string;
  resource: string;
}): Promise<HttpResponse> {
  const doc = await getSharedDoc(resource, connectionId, broadcast);
  onConnect(connectionId, doc, send);
  await doc.flush();
  await saveSharedDoc(resource, doc);
  return { statusCode: 200 };
}
