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
      const sub = await findSubscriptionByWorkspaceId(args.id);
      const newQuantity = await getSubscriptionMembersCount(sub.id);

      await updateStripeIfNeeded(sub.id, newQuantity);
      return { id: args.id };
    },
  },
};
