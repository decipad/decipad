import {
  GraphqlContext,
  ID,
  SectionInput,
  SectionRecord,
  Workspace,
} from '@decipad/backendtypes';
import { subscribe } from '@decipad/services/pubsub';
import tables from '@decipad/tables';
import { byAsc } from '@decipad/utils';
import assert from 'assert';
import { nanoid } from 'nanoid';
import { isAuthenticatedAndAuthorized, requireUser } from '../authorization';
import timestamp from '../utils/timestamp';

const resolvers = {
  Mutation: {
    async addSectionToWorkspace(
      _: unknown,
      { workspaceId, section }: { workspaceId: ID; section: SectionInput },
      context: GraphqlContext
    ): Promise<SectionRecord> {
      const resource = `/workspaces/${workspaceId}`;
      await isAuthenticatedAndAuthorized(resource, context, 'WRITE');

      const data = await tables();
      const newSection = {
        ...section,
        id: nanoid(),
        workspace_id: workspaceId,
        createdAt: timestamp(),
      };
      await data.sections.put(newSection);
      return newSection;
    },

    async addNotebookToSection(
      _: unknown,
      { sectionId, notebookId }: { sectionId: ID; notebookId: ID },
      context: GraphqlContext
    ) {
      const resource = `/pads/${notebookId}`;
      await isAuthenticatedAndAuthorized(resource, context, 'WRITE');

      const data = await tables();
      // await data.sectionpads.batchDelete('pad_id', notebookId);
      await data.sectionpads.put({
        id: nanoid(),
        pad_id: notebookId,
        section_id: sectionId,
      });
    },

    async removeSectionFromWorkspace(
      _: unknown,
      { workspaceId, sectionId }: { workspaceId: ID; sectionId: ID },
      context: GraphqlContext
    ) {
      const resource = `/workspaces/${workspaceId}`;
      await isAuthenticatedAndAuthorized(resource, context, 'WRITE');

      const data = await tables();
      await data.sections.delete({ id: sectionId });
      return true;
    },

    async updateSectionInWorkspace(
      _: unknown,
      {
        workspaceId,
        sectionId,
        section,
      }: { workspaceId: ID; sectionId: ID; section: SectionInput },
      context: GraphqlContext
    ) {
      const resource = `/workspaces/${workspaceId}`;
      await isAuthenticatedAndAuthorized(resource, context, 'WRITE');

      const data = await tables();
      const oldSection = await data.sections.get({ id: sectionId });
      const toUpdate = {
        createdAt: timestamp(), // overwritten, for typescript
        ...oldSection,
        ...section,
        workspace_id: workspaceId,
        id: sectionId,
      };

      await data.sections.put(toUpdate);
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
    async sections(workspace: Workspace): Promise<SectionRecord[]> {
      const data = await tables();

      const query = {
        IndexName: 'byWorkspace',
        KeyConditionExpression: 'workspace_id = :workspace_id',
        ExpressionAttributeValues: {
          ':workspace_id': workspace.id,
        },
      };
      const res = (await data.sections.query(query)).Items.sort(
        byAsc('createdAt')
      );
      return res;
    },
  },
};

export default resolvers;
