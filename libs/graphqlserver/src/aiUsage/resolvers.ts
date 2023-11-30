import { Workspace } from '@decipad/backendtypes';
import { getAiUsage } from './queries.helpers';

export default {
  Users: {
    async workspaceAiUsage(workspace: Workspace) {
      return getAiUsage(workspace.id, 'users');
    },
  },
};
