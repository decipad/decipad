import Resource from '@decipad/graphqlresource';
import tables from '@decipad/tables';
import { timestamp } from '@decipad/backend-utils';
import { nanoid } from 'nanoid';
import { resource } from '@decipad/backend-resources';
import {
  GraphqlContext,
  ID,
  Pad,
  PadInput,
  PermissionType,
} from '@decipad/graphqlserver-types';

const workspaces = resource('workspace');

export const padResource = Resource({
  resourceTypeName: 'pads',
  humanName: 'notebook',
  dataTable: async () => (await tables()).pads,
  toGraphql: (d) => ({
    ...d,
    createdAt: d.createdAt != null ? d.createdAt * 1000 : undefined,
  }),
  isPublic: (d: Pad) => Boolean(d.isPublic),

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
    isTemplate: 0,
  }),

  updateRecordFrom: (record: Pad, { pad }: { pad: PadInput }) => {
    return {
      ...record,
      ...pad,
    };
  },

  beforeCreate: async (
    { workspaceId }: { workspaceId: ID },
    context: GraphqlContext
  ) => {
    await workspaces.expectAuthorizedForGraphql({
      context,
      recordId: workspaceId,
      minimumPermissionType: PermissionType.Write,
    });
  },

  parentResourceUriFromCreateInput: ({ workspaceId }: { workspaceId?: ID }) =>
    workspaceId && `/workspaces/${workspaceId}`,
  /* eslint-disable camelcase */
  parentResourceUriFromRecord: ({ workspace_id }: { workspace_id?: ID }) =>
    /* eslint-disable camelcase */
    workspace_id && `/workspaces/${workspace_id}`,
  delegateAccessToParentResource: true,
});
