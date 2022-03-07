import { PadRecord, User } from '@decipad/backendtypes';
import Boom from '@hapi/boom';
import { Node } from 'slate';
import { create as createContent } from '../pad-content';
import { create as createPad } from './create';

export async function importDoc(
  workspaceId: string,
  source: string,
  user: User
): Promise<PadRecord> {
  let doc: Node[] | undefined;
  try {
    doc = JSON.parse(source).children;
  } catch (err) {
    throw Boom.notAcceptable(
      `Error parsing import content: ${(err as Error).message}`
    );
  }

  if (!doc) {
    throw Boom.notAcceptable('no document to import');
  }

  const pad = await createPad(workspaceId, { name: 'Imported notebook' }, user);
  await createContent(pad.id, doc);
  return pad;
}
