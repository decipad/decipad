import Resource from '@decipad/graphqlresource';
import tables from '@decipad/tables';
import { timestamp } from '@decipad/backend-utils';
import { nanoid } from 'nanoid';
import { resource } from '@decipad/backend-resources';
import { ID } from '@decipad/backendtypes';
import { GraphqlContext, PadInput } from '@decipad/graphqlserver-types';

const workspaces = resource('workspace');

export const padResource = Resource({
  resourceTypeName: 'pads',
  humanName: 'notebook',
  dataTable: async () => (await tables()).pads,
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
    section_id: pad.section_id,
    workspace_id: workspaceId,
    createdAt: timestamp(),
    isTemplate: 0,
  }),

  updateRecordFrom: (record, { pad }: { pad: PadInput }) => {
    return {
      ...record,
      ...pad,
      isTemplate: pad.isTemplate ? 1 : record.isTemplate,
    };
  },

  beforeCreate: async (
    { workspaceId }: { workspaceId: ID },
    context: GraphqlContext
  ) => {
    await workspaces.expectAuthorizedForGraphql({
      context,
      recordId: workspaceId,
      minimumPermissionType: 'READ',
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
