import { GraphqlContext, User, Workspace } from '@decipad/backendtypes';
import {
  getAiUsage,
  FrontendAiUsageRecord,
  updateExtraAiAllowance,
} from './queries.helpers';

export default {
  Mutation: {
    async updateExtraAiAllowance(
      _: unknown,
      {
        resourceType,
        resourceId,
        paymentMethodId,
      }: {
        resourceType: 'users' | 'workspaces';
        resourceId: string;
        paymentMethodId: string;
      },
      ctx: GraphqlContext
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
    async resourceUsages(user: User): Promise<Array<FrontendAiUsageRecord>> {
      return getAiUsage('users', user.id);
    },
  },
  Workspace: {
    async resourceUsages(
      workspace: Workspace
    ): Promise<Array<FrontendAiUsageRecord>> {
      return getAiUsage('workspaces', workspace.id);
    },
  },
};
