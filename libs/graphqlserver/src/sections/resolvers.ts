import {
  GraphqlContext,
  ID,
  SectionInput,
  SectionRecord,
  WorkspaceRecord,
} from '@decipad/backendtypes';
import Resource from '@decipad/graphqlresource';
import { subscribe } from '@decipad/services/pubsub';
import tables from '@decipad/tables';
import { identity } from '@decipad/utils';
import assert from 'assert';
import { getSections } from 'libs/services/src/sections';
import { nanoid } from 'nanoid';
import {
  isAuthenticatedAndAuthorized,
  loadUser,
  requireUser,
} from '../authorization';
import timestamp from '../utils/timestamp';

const sectionResource = Resource({
  resourceTypeName: 'sections',
  humanName: 'sections',
  dataTable: async () => (await tables()).sections,
  toGraphql: identity,
  newRecordFrom: ({
    workspaceId,
    section,
  }: {
    workspaceId: ID;
    section: SectionInput;
  }) => ({
    id: nanoid(),
    name: section.name,
    color: section.color,
    workspace_id: workspaceId,
    createdAt: timestamp(),
  }),

  updateRecordFrom: (
    record: SectionRecord,
    { section }: { section: SectionInput }
  ) => {
    return {
      ...record,
      ...section,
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

const resolvers = {
  Query: {
    async getSectionById(
      _: unknown,
      params: { id: ID },
      context: GraphqlContext
    ) {
      return sectionResource.getById(_, params, context);
    },
    async sections(
      _: unknown,
      { workspaceId }: { workspaceId: ID },
      context: GraphqlContext
    ) {
      return getSections({
        user: loadUser(context),
        workspaceId,
      });
    },
  },

  Mutation: {
    createSection: sectionResource.create,
    updateSection: sectionResource.update,
    removeSection: sectionResource.remove,
    // addPadToSection,
    // removePadFromSection,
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
          filter: JSON.stringify({ workspace_id: workspaceId }),
        });
      },
    },
  },

  Section: {
    async workspace(
      section: SectionRecord
    ): Promise<WorkspaceRecord | undefined> {
      const data = await tables();
      return data.workspaces.get({ id: section.workspace_id });
    },
  },
};

export default resolvers;
