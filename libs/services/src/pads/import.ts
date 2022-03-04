import { PadRecord, User } from '@decipad/backendtypes';
import { create as createContent } from '../pad-content';
import { create as createPad } from './create';

export async function importDoc(
  workspaceId: string,
  source: string,
  user: User
): Promise<PadRecord> {
  const pad = await createPad(workspaceId, { name: 'Imported notebook' }, user);
  const doc = JSON.parse(source).children;
  await createContent(pad.id, doc);
  return pad;
}
