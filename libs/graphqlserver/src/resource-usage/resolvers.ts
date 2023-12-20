import { getAiUsage, updateExtraAiAllowance } from './queries.helpers';
import { Resolvers } from '@decipad/graphqlserver-types';

const resolvers: Resolvers = {
  Mutation: {
    async updateExtraAiAllowance(
      _,
      { resourceType, resourceId, paymentMethodId },
      ctx
    ) {
      return updateExtraAiAllowance(
        resourceType,
        resourceId,
        paymentMethodId,
        ctx.user?.email
      );
    },
  },
  User: {
    async resourceUsages(user) {
      return getAiUsage('users', user.id);
    },
  },
  Workspace: {
    async resourceUsages(workspace) {
      return getAiUsage('workspaces', workspace.id);
    },
  },
};

export default resolvers;
