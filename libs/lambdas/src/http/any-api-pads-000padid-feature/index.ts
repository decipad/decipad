import { badRequest, notFound, unauthorized } from '@hapi/boom';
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
import { expectAuthenticated } from '@decipad/services/authentication';
import { z } from 'zod';

function getHash(content: Uint8Array): string {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, content);

  const value = toSlateDoc(doc.getArray());
  const version = md5(canonicalize(value));

  return version;
}

function getEmailDomain(email: string): string | undefined {
  const splitAt = email.split('@');
  if (splitAt.length !== 1) return undefined;

  return splitAt[0];
}

function isInternalEmail(email: string | null | undefined): boolean {
  if (email == null) return false;
  const domain = getEmailDomain(email);
  if (!domain) return false;

  return domain === 'decipad.com' || domain === 'n1n.co';
}

const emailParsing = z.string().email().refine(isInternalEmail);

export const handler = handle(async (event: APIGatewayProxyEventV2) => {
  const [{ user }] = await expectAuthenticated(event);
  if (!user) {
    throw unauthorized('Needs authentication');
  }

  const parsedEmail = emailParsing.safeParse(user.email);
  if (!parsedEmail.success) {
    throw unauthorized('Needs authentication');
  }

  const notebookId = getDefined(getDefined(event.pathParameters).padid);

  const data = await tables();
  const notebook = await data.pads.get({ id: notebookId });
  if (!notebook) {
    throw notFound('notebook not found');
  }

  if (!notebook.userAllowsPublicHighlighting) {
    throw badRequest('notebook is not publicly highlighted');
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
