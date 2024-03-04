import { Resolvers } from '@decipad/graphqlserver-types';
import {
  getPlansForCredits,
  getPlansForSubscriptions,
  getStripeCheckoutSession,
} from './pricing.helpers';

const resolvers: Resolvers = {
  Query: {
    getCreditsPlans: getPlansForCredits,
    getSubscriptionsPlans: getPlansForSubscriptions,
    async getStripeCheckoutSessionInfo(_, { priceId, workspaceId }, context) {
      const { user, event } = context;
      return getStripeCheckoutSession(priceId, workspaceId, user, event);
    },
  },
};

export default resolvers;
