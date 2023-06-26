import { GraphqlContext, ID, Workspace } from '@decipad/backendtypes';
import {
  findSubscriptionByWorkspaceId,
  getWorkspaceSubscription,
  updateStripeIfNeeded,
  cancelStripeSubscription,
} from './subscription.helpers';
import { getWorkspaceMembersCount } from '../workspaces/workspace.helpers';

export default {
  Workspace: {
    async workspaceSubscription(
      workspace: Workspace,
      _: unknown,
      context: GraphqlContext
    ) {
      return getWorkspaceSubscription(workspace.id, context);
    },
  },

  Mutation: {
    syncWorkspaceSeats: async (_: unknown, args: { id: string }) => {
      const workspaceId = args.id;
      const sub = await findSubscriptionByWorkspaceId(workspaceId);
      const newQuantity = await getWorkspaceMembersCount(workspaceId);

      await updateStripeIfNeeded(sub.id, newQuantity);
      return sub;
    },

    cancelWorkspaceSubscription: async (_: unknown, { id }: { id: ID }) => {
      const workspaceId = id;
      const subscription = await findSubscriptionByWorkspaceId(workspaceId);

      await cancelStripeSubscription(subscription.id);
    },
  },
};
