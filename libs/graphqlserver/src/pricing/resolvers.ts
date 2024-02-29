import { Resolvers } from '@decipad/graphqlserver-types';
import {
  getPlansForCredits,
  getPlansForSubscriptions,
  getStripePaymentIntent,
} from './pricing.helpers';

const resolvers: Resolvers = {
  Query: {
    getCreditsPlans: getPlansForCredits,
    getSubscriptionsPlans: getPlansForSubscriptions,
    async getStripePaymentIntentInfo(_, { priceId, workspaceId }, context) {
      const { user, event } = context;
      return getStripePaymentIntent(priceId, workspaceId, user, event);
    },
  },
};

export default resolvers;
