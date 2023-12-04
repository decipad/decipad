import { User, Workspace } from '@decipad/backendtypes';
import { getAiUsage, FrontendAiUsageRecord } from './queries.helpers';

export default {
  User: {
    async resourceUsages(user: User): Promise<Array<FrontendAiUsageRecord>> {
      return getAiUsage('users', user.id);
    },
  },
  Workspace: {
    async resourceUsages(
      workspace: Workspace
    ): Promise<Array<FrontendAiUsageRecord>> {
      const bruh = await getAiUsage('workspaces', workspace.id);
      console.log('Workspace: ', bruh);
      return bruh;
    },
  },
};
