import {
  ID,
  PadRecord,
  SectionInput,
  TableRecordIdentifier,
} from '@decipad/backendtypes';
import tables from '@decipad/tables';
import { nanoid } from 'nanoid';
import { create as createResourcePermission } from '../permissions';
import timestamp from '../utils/timestamp';

export async function create(
  workspaceId: ID,
  section: SectionInput,
  user: TableRecordIdentifier
): Promise<PadRecord> {
  const newSection = {
    ...section,
    id: nanoid(),
    workspace_id: workspaceId,
    createdAt: timestamp(),
  };

  const data = await tables();
  await data.pads.create(newSection);

  await createResourcePermission({
    resourceType: 'sections',
    resourceId: newSection.id,
    userId: user.id,
    type: 'ADMIN',
    givenByUserId: user.id,
    canComment: true,
    parentResourceUri: `/workspaces/${workspaceId}`,
  });

  return newSection;
}
