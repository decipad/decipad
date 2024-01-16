import { thirdParty } from '@decipad/backend-config';
import { CreditsPlan } from '@decipad/backendtypes';
import Boom from '@hapi/boom';
import Stripe from 'stripe';

const { secretKey, apiVersion, extraCreditsProdId } = thirdParty().stripe;
const stripe = new Stripe(secretKey, {
  apiVersion,
});

export const getPlansForCredits = async (): Promise<
  CreditsPlan | undefined
> => {
  try {
    const product = await stripe.products.retrieve(extraCreditsProdId);

    const creditsPlans = await stripe.prices.list({
      product: extraCreditsProdId,
    });

    const filteredPlans = creditsPlans.data.map((p) => {
      // eslint-disable-next-line camelcase
      const { id, metadata, unit_amount, currency } = p;
      return {
        id,
        title: metadata.title,
        description: metadata.description,
        // eslint-disable-next-line camelcase
        price: unit_amount ?? 0,
        currency,
        nrOfCredits: Number(metadata.credits),
        isDefault: metadata.isDefault === 'true',
        // not used yet
        promotionTag: metadata.promotionTag,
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
