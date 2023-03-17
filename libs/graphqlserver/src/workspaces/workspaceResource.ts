import {
  ID,
  PadInput,
  WorkspaceInput,
  WorkspaceRecord,
} from '@decipad/backendtypes';
import Resource from '@decipad/graphqlresource';
import tables from '@decipad/tables';
import { timestamp } from '@decipad/services/utils';
import { nanoid } from 'nanoid';

export const workspaceResource = Resource({
  resourceTypeName: 'workspaces',
  humanName: 'workspace',
  dataTable: async () => (await tables()).workspaces,
  toGraphql: (d) => ({
    ...d,
    createdAt: d.createdAt != null ? d.createdAt * 1000 : undefined,
  }),
  isPublic: (d) => Boolean(d.isPublic),

  newRecordFrom: ({
    workspaceId,
    pad,
  }: {
    workspaceId: ID;
    pad: PadInput;
  }) => ({
    id: nanoid(),
    name: pad.name,
    icon: pad.icon,
    status: pad.status,
    archived: pad.archived,
    workspace_id: workspaceId,
    section_id: pad.section_id,
    createdAt: timestamp(),
  }),

  updateRecordFrom: (
    record: WorkspaceRecord,
    { workspace }: { workspace: WorkspaceInput }
  ) => {
    return {
      ...record,
      ...workspace,
    };
  },
});
