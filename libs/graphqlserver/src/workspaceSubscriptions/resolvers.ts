import { GraphqlContext, Workspace } from '@decipad/backendtypes';
import {
  findSubscriptionByWorkspaceId,
  getSubscriptionMembersCount,
  getWorkspaceSubscription,
  updateStripeIfNeeded,
} from './subscription.helpers';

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
      const newQuantity = await getSubscriptionMembersCount(workspaceId);

      await updateStripeIfNeeded(sub.id, newQuantity);
      return sub;
    },
  },
};
