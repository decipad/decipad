import { User, Workspace } from '@decipad/backendtypes';
import { getAiUsage } from './queries.helpers';

export default {
  User: {
    async aiUsage(user: User) {
      return getAiUsage(user.id, 'users');
    },
  },
  // Workspace: {
  //   async aiUsage(workspace: Workspace) {
  //     return getAiUsage(workspace.id, 'workspaces');
  //   },
  // },
};
