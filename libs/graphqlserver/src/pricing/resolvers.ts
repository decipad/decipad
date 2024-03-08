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
    getStripeCheckoutSessionInfo: getStripeCheckoutSession,
    // async getStripeCheckoutSessionInfo(_, { priceId, workspaceId }, context) {
    //   const { user } = context;
    //   return getStripeCheckoutSession(priceId, workspaceId, user);
    // },
  },
};

export default resolvers;
