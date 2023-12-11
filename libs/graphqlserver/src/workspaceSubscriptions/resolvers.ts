import {
  findSubscriptionByWorkspaceId,
  getWorkspaceSubscription,
  updateStripeIfNeeded,
} from './subscription.helpers';
import { getWorkspaceMembersCount } from '../workspaces/workspace.helpers';
import { Resolvers } from '@decipad/graphqlserver-types';

const resolvers: Resolvers = {
  Workspace: {
    async workspaceSubscription(workspace, _, context) {
      return getWorkspaceSubscription(workspace.id, context);
    },
  },

  Mutation: {
    syncWorkspaceSeats: async (_, { id: workspaceId }, ctx) => {
      const sub = await findSubscriptionByWorkspaceId(workspaceId);
      const newQuantity = await getWorkspaceMembersCount(workspaceId);

      await updateStripeIfNeeded(ctx.event, sub, newQuantity);
      return sub;
    },
  },
};

export default resolvers;
