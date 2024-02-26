import { limits, plans, thirdParty } from '@decipad/backend-config';
import { SubscriptionPlan } from '@decipad/backendtypes';
import { QueryResolvers } from '@decipad/graphqlserver-types';
import Boom from '@hapi/boom';
import Stripe from 'stripe';

const { secretKey, apiVersion, extraCreditsProdId, subscriptionsProdId } =
  thirdParty().stripe;
const stripe = new Stripe(secretKey, {
  apiVersion,
});

export const getPlansForCredits: QueryResolvers['getCreditsPlans'] =
  async () => {
    try {
      const product = await stripe.products.retrieve(extraCreditsProdId);

      const creditsPlans = await stripe.prices.list({
        product: extraCreditsProdId,
      });

      const filteredPlans = creditsPlans.data.map((p) => {
        // eslint-disable-next-line camelcase
        const { id, metadata, unit_amount, currency } = p;
        const {
          credits,
          isDefault,
          promotionTag,
          pricePerSeat,
          storage,
          queries,
          description,
        } = metadata;
        return {
          id,
          title: metadata.title,
          description: description,
          // eslint-disable-next-line camelcase
          price: unit_amount ?? 0,
          currency,
          credits: Number(credits),
          isDefault: isDefault === 'true',
          // not used yet
          promotionTag: promotionTag,
          pricePerSeat: pricePerSeat,
          storage: Number(storage),
          queries: Number(queries),
        };
      });

      const { metadata, id } = product;
      return {
        id,
        title: metadata.title,
        plans: filteredPlans,
      };
    } catch (err) {
      throw Boom.badImplementation('Error on Stripe configuration: ', err);
    }
  };

export const getPlansForSubscriptions: QueryResolvers['getSubscriptionsPlans'] =
  async () => {
    try {
      const subscriptionPlansAndData = await stripe.prices.list({
        product: subscriptionsProdId,
        active: true,
      });

      const subscriptionPlans = (subscriptionPlansAndData.data || []).filter(
        (s) => s.metadata.type === 'plan'
      );

      const pricesPerSeat = (subscriptionPlansAndData.data || []).filter(
        (s) => s.metadata.type === 'seat'
      );

      const allPlans: SubscriptionPlan[] = subscriptionPlans.map((p) => {
        // eslint-disable-next-line camelcase
        const { id, metadata, unit_amount, currency } = p;
        const {
          seats,
          credits,
          queries,
          description,
          storage,
          isDefault,
          key,
          publishingControls,
          documentGuests,
          paymentLink,
          title,
        } = metadata;
        return {
          id,
          currency,
          title,
          key,
          paymentLink,
          // eslint-disable-next-line camelcase
          price: unit_amount ?? 0,
          seats: Number(seats) || 0,
          credits: Number(credits) || 0,
          queries: Number(queries) || 0,
          description,
          storage: Number(storage) || 0,
          isDefault: isDefault === 'true',
          pricePerSeat:
            pricesPerSeat.find((price) => price.metadata?.key === key)
              ?.unit_amount ?? 0,
          publishingControls: Boolean(publishingControls),
          documentGuests: Boolean(documentGuests),
        };
      });

      // small hack to include free plan so we don't have to read env variables in the FE
      allPlans.push({
        id: plans().free,
        key: plans().free,
        credits: limits().maxCredits.free,
        title: plans().freePlanName,
        seats: 1,
        queries: limits().maxCredits.free,
        description:
          'The perfect starting point. All the good data modeling stuff, no fluff.',
      });

      return allPlans;
    } catch (err) {
      throw Boom.badImplementation('Error on Stripe configuration: ', err);
    }
  };
