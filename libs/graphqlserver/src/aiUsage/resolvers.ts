import { User } from '@decipad/backendtypes';
import { getAiUsage } from './queries.helpers';

export default {
  User: {
    async aiUsage(user: User) {
      return getAiUsage(user.id, 'users');
    },
  },
};
