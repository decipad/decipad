import {
  GraphqlContext,
  ID,
  Pad,
  PadInput,
  PadRecord,
  PageInput,
  RoleRecord,
  User,
  WorkspaceRecord,
} from '@decipad/backendtypes';
import Resource from '@decipad/graphqlresource';
import { expectAuthorized } from '@decipad/services/authorization';
import {
  create as createPad2,
  duplicate as duplicateSharedDoc,
  importDoc,
} from '@decipad/services/pads';
import { subscribe } from '@decipad/services/pubsub';
import {
  ensurePrivateWorkspaceForUser,
  ensurePublicWorkspaceForUser,
} from '@decipad/services/workspaces';
import tables from '@decipad/tables';
import { identity } from '@decipad/utils';
import { UserInputError } from 'apollo-server-lambda';
import assert from 'assert';
import { nanoid } from 'nanoid';
import {
  isAuthenticatedAndAuthorized,
  loadUser,
  requireUser,
} from '../authorization';
import paginate from '../utils/paginate';

const padResource = Resource({
  resourceTypeName: 'pads',
  humanName: 'notebook',
  dataTable: async () => (await tables()).pads,
  toGraphql: identity,
  isPublic: (d: PadRecord) => Boolean(d.isPublic),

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
    workspace_id: workspaceId,
  }),

  updateRecordFrom: (record: PadRecord, { pad }: { pad: PadInput }) => {
    return {
      ...record,
      ...pad,
    };
  },

  beforeCreate: async (
    { workspaceId }: { workspaceId: ID },
    context: GraphqlContext
  ) => {
    const workspaceResource = `/workspaces/${workspaceId}`;
    await isAuthenticatedAndAuthorized(workspaceResource, context, 'WRITE');
  },

  parentResourceUriFromCreateInput: ({ workspaceId }: { workspaceId: ID }) =>
    `/workspaces/${workspaceId}`,
  /* eslint-disable camelcase */
  parentResourceUriFromRecord: ({ workspace_id }: { workspace_id: ID }) =>
    /* eslint-disable camelcase */
    `/workspaces/${workspace_id}`,
});

const byPadCreationDateDesc = (a: PadRecord, b: PadRecord): number => {
  const diff = (b.createdAt || 0) - (a.createdAt || 0);
  if (!diff) {
    if (a.name > b.name) {
      return -1;
    }
    if (a.name === b.name) {
      return 0;
    }
    return 1;
  }
  return diff;
};

const resolvers = {
  Query: {
    getPadById: padResource.getById,

    async pads(
      _: unknown,
      { page, workspaceId }: { page: PageInput; workspaceId: ID },
      context: GraphqlContext
    ) {
      const data = await tables();

      const workspace = await data.workspaces.get({ id: workspaceId });
      if (!workspace) {
        throw new UserInputError(`Unknown workspace with id ${workspaceId}`);
      }

      if (!workspace.isPublic) {
        const user = loadUser(context);
        await expectAuthorized({
          resource: `/workspaces/${workspaceId}`,
          user,
          permissionType: 'READ',
        });
      }

      const query = {
        IndexName: 'byWorkspace',
        KeyConditionExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':workspace_id': workspaceId,
        },
      };

      const pads = await paginate<PadRecord, PadRecord>(data.pads, query, page);
      return {
        // TODO: this ad-hoc sorting is a hack, to get stabler outputs for tests
        // TODO: the sorting should come directly from the database
        ...pads,
        items: pads.items.sort(byPadCreationDateDesc),
      };
    },
  },

  Mutation: {
    createPad: padResource.create,
    updatePad: padResource.update,
    removePad: padResource.remove,
    sharePadWithRole: padResource.shareWithRole,
    unsharePadWithRole: padResource.unshareWithRole,
    sharePadWithUser: padResource.shareWithUser,
    unsharePadWithUser: padResource.unshareWithUser,
    sharePadWithEmail: padResource.shareWithEmail,
    sharePadWithSecret: padResource.shareWithSecret,
    unshareNotebookWithSecret: padResource.unshareWithSecret,

    async duplicatePad(
      _: unknown,
      {
        id,
        targetWorkspace,
        document,
      }: { id: ID; targetWorkspace?: string; document?: string },
      context: GraphqlContext
    ): Promise<Pad> {
      const resource = `/pads/${id}`;
      const data = await tables();
      const previousPad = await data.pads.get({ id });

      if (!previousPad) {
        throw new UserInputError('No such pad');
      }

      if (!previousPad.isPublic) {
        await isAuthenticatedAndAuthorized(resource, context, 'READ');
      }

      previousPad.name = `Copy of ${previousPad.name}`;

      const workspaceId = targetWorkspace || previousPad.workspace_id;

      const workspaceResource = `/workspaces/${workspaceId}`;
      const user = await isAuthenticatedAndAuthorized(
        workspaceResource,
        context,
        'WRITE'
      );

      const clonedPad = await createPad2(workspaceId, previousPad, user);
      if (document) {
        return importDoc({
          workspaceId,
          source: document,
          user,
          pad: clonedPad,
        });
      }
      await duplicateSharedDoc(id, clonedPad.id, previousPad.name);
      return clonedPad;
    },

    async setPadPublic(
      _: unknown,
      { id, isPublic }: { id: ID; isPublic: boolean },
      context: GraphqlContext
    ): Promise<Pad> {
      const resource = `/pads/${id}`;
      await isAuthenticatedAndAuthorized(resource, context, 'ADMIN');
      const data = await tables();
      const pad = await data.pads.get({ id });
      if (!pad) {
        throw new UserInputError('No such pad');
      }
      const user = requireUser(context);
      const targetWorkspace = await (isPublic
        ? ensurePublicWorkspaceForUser(user)
        : ensurePrivateWorkspaceForUser(user));

      pad.isPublic = isPublic;
      pad.workspace_id = targetWorkspace.id;
      await data.pads.put(pad);
      return pad;
    },

    async importPad(
      _: unknown,
      { workspaceId, source }: { workspaceId: ID; source: string },
      context: GraphqlContext
    ): Promise<Pad> {
      const workspaceResource = `/workspaces/${workspaceId}`;
      const user = await isAuthenticatedAndAuthorized(
        workspaceResource,
        context,
        'WRITE'
      );

      return importDoc({ workspaceId, source, user });
    },
  },

  Subscription: {
    padsChanged: {
      async subscribe(
        _: unknown,
        { workspaceId }: { workspaceId: ID },
        context: GraphqlContext
      ) {
        const user = requireUser(context);
        assert(context.subscriptionId, 'no subscriptionId in context');
        assert(context.connectionId, 'no connectionId in context');
        return subscribe({
          subscriptionId: context.subscriptionId,
          connectionId: context.connectionId,
          user,
          type: 'padsChanged',
          filter: JSON.stringify({ workspace_id: workspaceId }),
        });
      },
    },
  },

  Pad: {
    access: padResource.access,
    myPermissionType: async (
      parent: PadRecord,
      params: unknown,
      context: GraphqlContext
    ) => {
      const permissionType = await padResource.myPermissionType(
        parent,
        params,
        context
      );
      if (permissionType == null && parent.isPublic) {
        return 'READ';
      }
      return permissionType;
    },

    async workspace(pad: PadRecord): Promise<WorkspaceRecord | undefined> {
      const data = await tables();
      return data.workspaces.get({ id: pad.workspace_id });
    },
  },

  /* eslint-disable camelcase */

  RoleAccess: {
    async role({ role_id }: { role_id: ID }): Promise<RoleRecord | undefined> {
      const data = await tables();
      return data.workspaceroles.get({ id: role_id });
    },
  },

  UserAccess: {
    async user({ user_id }: { user_id: ID }): Promise<User | undefined> {
      const data = await tables();
      return data.users.get({ id: user_id });
    },
  },
};

export default resolvers;
