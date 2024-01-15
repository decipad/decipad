import { Resolvers } from '@decipad/graphqlserver-types';
import { getPlansForCredits } from './pricing.helpers';

const resolvers: Resolvers = {
  Query: {
    async getCreditsPlans() {
      return getPlansForCredits();
    },
  },
};

export default resolvers;
