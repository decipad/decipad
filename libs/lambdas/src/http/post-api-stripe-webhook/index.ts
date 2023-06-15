import { APIGatewayProxyEventV2 } from 'aws-lambda';
// eslint-disable-next-line import/no-extraneous-dependencies
import { Stripe } from 'stripe';
import Boom from '@hapi/boom';
import { thirdParty } from '@decipad/config';
import handle from '../handle';
import { processSessionComplete } from './processStripeEvents';

const stripeConfig = thirdParty().stripe;

export const stripe = new Stripe(
  'pk_test_51J3IJaB0kCiHMJmLLVOuP3EvQydQUapNq7cUlEJs7WxIuv6AOFix7iz7urY9vJu8mQR0q6D9KIRb5zbf9184ykzJ00w67LiHvu',
  {
    apiVersion: '2022-11-15',
  }
);

export const handler = handle(async (event: APIGatewayProxyEventV2) => {
  if (!event.body) {
    throw Boom.notAcceptable('No Stripe event passed');
  }

  const sig = event.headers['stripe-signature'];
  let stripeEvent: Stripe.Event;

  try {
    stripeEvent = stripe.webhooks.constructEvent(
      event.body,
      sig || '',
      'whsec_5OFckdB3UAvB6IzPG3FRZ9693S46b5SE'
    );

    switch (stripeEvent.type) {
      case 'checkout.session.completed':
        return processSessionComplete(stripeEvent);
      default:
        // TODO: implement other supported stripe events
        throw Boom.teapot(`webhook ignored: ${stripeEvent.type}`);
    }
  } catch (err: any) {
    throw Boom.forbidden(`Webhook Error: ${err.message}`);
  }
});
