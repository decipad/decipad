import {
  GraphqlContext,
  ID,
  PageInput,
  Section,
  SectionInput,
  Workspace,
} from '@decipad/backendtypes';
import tables, { allPages } from '@decipad/tables';
import assert from 'assert';

import { subscribe } from '@decipad/services/pubsub';
import { nanoid } from 'nanoid';
import { isAuthenticatedAndAuthorized, requireUser } from '../authorization';
import timestamp from '../utils/timestamp';

const resolvers = {
  Query: {
    async sections(
      _: unknown,
      { workspaceId }: { workspaceId: ID },
      context: GraphqlContext
    ) {
      const user = requireUser(context);

      const data = await tables();
      const query = {
        IndexName: 'byUserAndWorkspace',
        KeyConditionExpression:
          'user_id = :user_id and workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':user_id': user.id,
          ':workspace_id': workspaceId,
        },
      };
      const sections = [];
      for await (const section of allPages(data.sections, query)) {
        if (section) {
          sections.push(section);
        }
      }

      return sections.sort((x, z) => (x.createdAt > z.createdAt ? -1 : 1));
    },

    async workspaceBySection(
      _: unknown,
      {
        workspaceId,
        sectionId,
      }: { workspaceId: ID; sectionId: ID; page: PageInput },
      context: GraphqlContext
    ) {
      const user = requireUser(context);

      const query = {
        IndexName: 'byUserAndSection',
        KeyConditionExpression: 'user_id = :user_id and section = :section_id',
        FilterExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':user_id': user.id,
          ':section_id': sectionId,
          ':workspace_id': workspaceId,
        },
      };

      const data = await tables();

      const workspaces = [];

      for await (const userSectionResource of allPages(
        data.usersectionresources,
        query
      )) {
        if (userSectionResource) {
          workspaces.push(userSectionResource.workspace_id);
        }
      }

      assert.strictEqual(workspaces.length, 1);

      return data.workspaces.get({ id: workspaces[0] });
    },
  },

  Mutation: {
    async addSectionToWorkspace(
      _: unknown,
      { workspaceId, section }: { workspaceId: ID; section: SectionInput },
      context: GraphqlContext
    ) {
      const resource = `/workspaces/${workspaceId}`;
      await isAuthenticatedAndAuthorized(resource, context, 'WRITE');

      const data = await tables();
      const newSection = {
        ...section,
        id: `${resource}/sections/${nanoid()}`,
        workspace_id: workspaceId,
        createdAt: timestamp(),
      };
      await data.sections.put(newSection);
    },

    async removeSectionFromWorkspace(
      _: unknown,
      { workspaceId, sectionId }: { workspaceId: ID; sectionId: ID },
      context: GraphqlContext
    ) {
      const resource = `/workspaces/${workspaceId}`;
      await isAuthenticatedAndAuthorized(resource, context, 'WRITE');

      const data = await tables();
      const dbSectionId = `${resource}/sections/${sectionId}`;
      await data.sections.delete({ id: dbSectionId });
    },
  },

  Subscription: {
    sectionsChanged: {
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
          type: 'sectionsChanged',
          filter: JSON.stringify({ workspaceId }),
        });
      },
    },
  },

  Workspace: {
    async sections(workspace: Workspace): Promise<Section[]> {
      const resource = `/workspaces/${workspace.id}`;
      const data = await tables();

      const query = {
        IndexName: 'byResource',
        KeyConditionExpression: 'resource_uri = :resource_uri',
        ExpressionAttributeValues: {
          ':resource_uri': resource,
        },
      };
      const sections = [];
      for await (const section of allPages(data.section, query)) {
        if (section) {
          sections.push(section);
        }
      }
      return sections.sort((x, z) => (x.createdAt > z.createdAt ? -1 : 1));
    },
  },
};

export default resolvers;
