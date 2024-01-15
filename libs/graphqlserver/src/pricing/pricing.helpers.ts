import { thirdParty } from '@decipad/backend-config';
import { CreditsPlan } from '@decipad/backendtypes';
import Stripe from 'stripe';

const { secretKey, apiVersion, extraCreditsProdId } = thirdParty().stripe;
const stripe = new Stripe(secretKey, {
  apiVersion,
});

export const getPlansForCredits = async (): Promise<CreditsPlan> => {
  // TODO: check what happens if IDs are invalid
  const product = await stripe.products.retrieve(extraCreditsProdId);

  const creditsPlans = await stripe.prices.list({
    product: extraCreditsProdId,
  });

  const filteredPlans = creditsPlans.data.map((p) => {
    return {
      id: p.id,
      title: p.metadata.title,
      description: p.metadata.description,
      price: p.unit_amount ?? 0,
      nrOfCredits: Number(p.metadata.credits),
    };
  });

  const { metadata, id } = product;
  return {
    id,
    title: metadata.title,
    plans: filteredPlans,
  };
};
