import { Resolvers } from '@decipad/graphqlserver-types';
import {
  getPlansForCredits,
  getPlansForSubscriptions,
} from './pricing.helpers';

const resolvers: Resolvers = {
  Query: {
    async getCreditsPlans() {
      return getPlansForCredits();
    },
    async getSubscriptionsPlans() {
      return getPlansForSubscriptions();
    },
  },
};

export default resolvers;
