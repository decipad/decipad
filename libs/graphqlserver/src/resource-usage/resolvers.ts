import { User, Workspace } from '@decipad/backendtypes';
import { getAiUsage, FrontendAiUsageRecord } from './queries.helpers';

export default {
  User: {
    async aiUsage(user: User): Promise<Array<FrontendAiUsageRecord>> {
      return getAiUsage('users', user.id);
    },
  },
  Workspace: {
    async aiUsage(workspace: Workspace): Promise<Array<FrontendAiUsageRecord>> {
      return getAiUsage('workspaces', workspace.id);
    },
  },
};
