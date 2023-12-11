import stringify from 'json-stringify-safe';
import assert from 'assert';
import { unauthorized } from '@hapi/boom';
import { Doc as YDoc, applyUpdate } from 'yjs';
import {
  GraphqlContext,
  ID,
  PadInput,
  PadRecord,
  PageInput,
  RoleRecord,
  Section,
  SectionRecord,
  User,
  WorkspaceRecord,
  PagedResult,
  PermissionType,
} from '@decipad/backendtypes';
import { subscribe } from '@decipad/services/pubsub';
import tables from '@decipad/tables';
import { getDefined } from '@decipad/utils';
import {
  getNotebooksSharedWith,
  getWorkspaceNotebooks,
} from '@decipad/services/notebooks';
import { resource } from '@decipad/backend-resources';
import { toSlateDoc } from '@decipad/slate-yjs';
import { searchTemplates } from '@decipad/backend-search';
import { getNotebookInitialState } from '@decipad/backend-notebook-content';
import {
  isAuthenticatedAndAuthorized,
  isAuthorized,
  isSuperAdmin,
  requireUser,
} from '../authorization';
import { accessTokenFor } from '../utils/accessTokenFor';
import {
  createOrUpdateSnapshot,
  createSnapshot,
  getSnapshots,
} from './snapshots';
import { duplicatePad } from './duplicatePad';
import { importPad } from './importPad';
import { setPadPublic } from './setPadPublic';
import { movePad } from './movePad';
import { padResource } from './padResource';
import { maximumPermissionIn } from 'libs/services/src/authorization/maximum-permission';
import { notebook } from 'libs/backend-resources/src/resources';
import { Pad, PagedPadResult, Resolvers } from '../generated/graphql-types';

const MAX_INITIAL_STATE_PAYLOAD_SIZE = 5 * 1000 * 1000; // 5MB

const workspaces = resource('workspace');

const resolvers: Resolvers = {
  Query: {
    async getPadById(_, params, context) {
      // So we can set `initialState` to be the last published snapshot.
      context.snapshotName = params.snapshotName;

      return (await padResource.getById(_, params, context)) as Pad;
    },

    async pads(_, { page, workspaceId }, context) {
      const workspaceResource = `/workspaces/${workspaceId}`;
      if (await isAuthorized(workspaceResource, context, 'READ')) {
        return (await getWorkspaceNotebooks({
          workspaceId,
          page,
        })) as PagedPadResult;
      }
      return {
        items: [],
        count: 0,
        hasNextPage: false,
      };
    },

    async padsSharedWithMe(_, { page }, context) {
      return (await getNotebooksSharedWith({
        user: requireUser(context),
        page,
      })) as PagedPadResult;
    },

    async searchTemplates(_, { query, page }, context) {
      requireUser(context);

      const { maxItems, cursor: cursorString = '0' } = page;
      const cursor = parseInt(cursorString as string, 10);
      const results = await searchTemplates(query, {
        startIndex: cursor,
        maxResults: maxItems + 1,
      });

      const userResultSize =
        results.length > maxItems ? maxItems : results.length;

      return {
        cursor: String(cursor + results.length),
        hasNextPage: userResultSize < results.length,
        count: userResultSize,
        items: results
          .slice(0, userResultSize)
          .map((r) => r.notebook) as Array<Pad>,
      };
    },
  },

  Mutation: {
    async createPad(_, opts, context) {
      const workspaceResource = `/workspaces/${opts.workspaceId}`;
      await isAuthenticatedAndAuthorized(workspaceResource, context, 'WRITE');

      const { pad } = opts;

      if (opts.sectionId) {
        pad.section_id = opts.sectionId;
      }

      return (await padResource.create(
        _,
        { workspaceId: opts.workspaceId, pad: pad as PadInput },
        context
      )) as Pad;
    },
    async updatePad(parent, { id, pad }, context) {
      if (pad.isTemplate && !(await isSuperAdmin(context))) {
        throw unauthorized();
      }
      return (await padResource.update(
        parent,
        { id, pad: pad as PadInput },
        context
      )) as Pad;
    },
    removePad: padResource.remove,
    sharePadWithRole: padResource.shareWithRole,
    unsharePadWithRole: padResource.unshareWithRole,
    sharePadWithUser: padResource.shareWithUser,
    unsharePadWithUser: padResource.unshareWithUser,
    sharePadWithEmail: padResource.shareWithEmail,
    sharePadWithSecret: padResource.shareWithSecret,
    unshareNotebookWithSecret: padResource.unshareWithSecret,

    duplicatePad,
    setPadPublic,
    createOrUpdateSnapshot,
    createSnapshot,
    movePad,
    importPad: async (
      parent: unknown,
      args: { workspaceId: ID; source: string },
      context: GraphqlContext
    ) => padResource.toGraphql(await importPad(parent, args, context)),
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
          filter: stringify({ workspace_id: workspaceId }),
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
      const notebookPermission = await padResource.myPermissionType(
        parent,
        params,
        context
      );
      const workspaceRes = getDefined(notebook.parentResourceUriFromRecord)(
        parent
      );
      const workspacePermission =
        workspaceRes && (await isAuthorized(workspaceRes, context, 'WRITE'));

      const maxPermission = maximumPermissionIn(
        [notebookPermission, workspacePermission].filter(
          Boolean
        ) as Array<PermissionType>
      );

      // allow the user to have read permission if the notebook is public
      const effectivePermission =
        maxPermission ??
        (parent.isPublic
          ? parent.isPublicWritable
            ? 'WRITE'
            : 'READ'
          : undefined);

      context.readingModePermission = effectivePermission === 'READ';
      return effectivePermission;
    },

    async workspace(
      pad: PadRecord,
      _: unknown,
      context: GraphqlContext
    ): Promise<WorkspaceRecord | Partial<WorkspaceRecord> | undefined> {
      const data = await tables();

      const workspaceResource = getDefined(
        notebook.parentResourceUriFromRecord
      )(pad);

      if (
        workspaceResource &&
        pad.workspace_id &&
        (await isAuthorized(workspaceResource, context, 'READ'))
      ) {
        return data.workspaces.get({ id: pad.workspace_id });
      }
      // small hack to avoid setting the name of the workspace as nullable and changing several files
      return { id: pad.workspace_id ?? 'fakeid', name: '' };
    },

    async section(
      pad: PadRecord,
      _: unknown,
      context: GraphqlContext
    ): Promise<SectionRecord | undefined> {
      if (!pad.section_id) {
        return;
      }
      const workspaceResource = `/workspaces/${pad.workspace_id}`;
      if (!(await isAuthorized(workspaceResource, context, 'READ'))) {
        return undefined;
      }
      const data = await tables();
      return data.sections.get({ id: pad.section_id });
    },

    async padConnectionParams(
      pad: PadRecord,
      __: unknown,
      context: GraphqlContext
    ) {
      return {
        url: `${getDefined(
          process.env.ARC_WSS_URL,
          'need ARC_WSS_URL environment variable to be defined'
        )}?doc=${encodeURIComponent(pad.id)}&protocol=2`,
        token: await accessTokenFor(context.event, 'pubsub'),
      };
    },

    async initialState(
      pad: PadRecord,
      params: unknown,
      context: GraphqlContext
    ) {
      const permissionType = await padResource.myPermissionType(
        pad,
        params,
        context
      );
      const snapshotName =
        (permissionType == null || permissionType === 'READ') &&
        !context.snapshotName
          ? 'Published 1'
          : context.snapshotName;
      const initialState = await getNotebookInitialState(pad.id, snapshotName);
      if (initialState.length >= MAX_INITIAL_STATE_PAYLOAD_SIZE) {
        return null;
      }
      return Buffer.from(initialState).toString('base64');
    },

    async snapshots(pad: PadRecord) {
      return getSnapshots({
        notebookId: pad.id,
      });
    },

    async document(pad: PadRecord) {
      const initialState = await getNotebookInitialState(pad.id);
      const doc = new YDoc();
      applyUpdate(doc, initialState);

      return JSON.stringify({ children: toSlateDoc(doc.getArray()) });
    },
  },

  /* eslint-disable camelcase */

  RoleAccess: {
    async role({ role_id }: { role_id: ID }): Promise<RoleRecord | undefined> {
      const data = await tables();
      return data.workspaceroles.get({ id: role_id });
    },
  },

  Section: {
    async pads(
      section: Section,
      _: unknown,
      context: GraphqlContext
    ): Promise<PadRecord[]> {
      await workspaces.expectAuthorizedForGraphql({
        context,
        recordId: section.workspace_id,
        minimumPermissionType: 'READ',
      });
      const data = await tables();

      const query = {
        IndexName: 'bySection',
        KeyConditionExpression: 'section_id = :section_id',
        ExpressionAttributeValues: {
          ':section_id': section.id,
        },
      };

      const padIds = (await data.pads.query(query)).Items.map((e) => e.id);
      return data.pads.batchGet(padIds);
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
