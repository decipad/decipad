import type { WorkspaceExecutedQueryRecord } from '@decipad/backendtypes';
import {
  incrementQueryCount,
  getWorkspaceExecutedQuery,
} from './queries.helpers';
import type {
  Resolvers,
  WorkspaceExecutedQuery,
} from '@decipad/graphqlserver-types';

function workspaceExecutedQueryRecordToGraphql(
  record: WorkspaceExecutedQueryRecord | undefined
): WorkspaceExecutedQuery | null {
  if (!record) return null;
  return record as WorkspaceExecutedQuery;
}

/**
 * @deprecated in favour of the 'resource-usage'.
 */
const resolvers: Resolvers = {
  Workspace: {
    async workspaceExecutedQuery(workspace) {
      return workspaceExecutedQueryRecordToGraphql(
        await getWorkspaceExecutedQuery(workspace.id)
      );
    },
  },

  Mutation: {
    async incrementQueryCount(_, { id }, context) {
      return incrementQueryCount(context.event, id);
    },
  },
};

export default resolvers;
