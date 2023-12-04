import { User, Workspace } from '@decipad/backendtypes';
import { getAiUsage, FrontendAiUsageRecord } from './queries.helpers';

export default {
  User: {
    async resourceUsage(user: User): Promise<Array<FrontendAiUsageRecord>> {
      return getAiUsage('users', user.id);
    },
  },
  Workspace: {
    async resourceUsage(
      workspace: Workspace
    ): Promise<Array<FrontendAiUsageRecord>> {
      return getAiUsage('workspaces', workspace.id);
    },
  },
};
