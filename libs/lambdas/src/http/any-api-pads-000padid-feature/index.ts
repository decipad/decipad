import { notFound, unauthorized } from '@hapi/boom';
import { getDefined } from '@decipad/utils';
import handle from '../handle';
import { tables, timestamp } from '@decipad/tables';
import { APIGatewayProxyEventV2 } from 'aws-lambda';
import { getNotebookInitialState } from '@decipad/backend-notebook-content';
import { nanoid } from 'nanoid';
import * as Y from 'yjs';
import { toSlateDoc } from '@decipad/slate-yjs';
import md5 from 'md5';
import { canonicalize } from 'json-canonicalize';

const VERY_SECRET_API_KEY = 'sudo';

function getHash(content: Uint8Array): string {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, content);

  const value = toSlateDoc(doc.getArray());
  const version = md5(canonicalize(value));

  return version;
}

export const handler = handle(async (event: APIGatewayProxyEventV2) => {
  if (event.headers.secret !== VERY_SECRET_API_KEY) {
    throw unauthorized('You dont have permission for this!');
  }

  const notebookId = getDefined(getDefined(event.pathParameters).padid);

  const data = await tables();
  const notebook = await data.pads.get({ id: notebookId });
  if (!notebook) {
    throw notFound('notebook not found');
  }

  const notebookContent = await getNotebookInitialState(
    notebookId,
    'Published 1'
  );

  if (notebookContent.length === 0) {
    throw notFound('This notebook is not published');
  }

  await data.docsyncsnapshots.put({
    id: nanoid(),
    docsync_id: notebookId,
    snapshotName: 'Featured 1',
    updatedAt: timestamp(),
    createdAt: timestamp(),
    version: getHash(notebookContent),
  });

  return {
    statusCode: 200,
  };
});
