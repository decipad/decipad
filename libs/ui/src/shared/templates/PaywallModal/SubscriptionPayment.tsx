import { FC, useCallback } from 'react';
import * as Styled from './styles';
import format from 'date-fns/format';
import { Divider } from '../../atoms';
import {
  //Elements,
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
//import { SubscriptionPaymentForm } from './SubscriptionPaymentForm';
import { useGetStripePaymentIntentInfoQuery } from '@decipad/graphql-client';
import { env } from '@decipad/utils';

interface SubscriptionPlan {
  id: string;
  key: string;
  title?: string | null;
  price: number;
  currency?: string | null;
  description?: string | null;
  seats?: number | null;
  pricePerSeat?: number | null;
  credits?: number | null;
  queries?: number | null;
  storage?: number | null;
  documentGuests?: boolean | null;
  publishingControls?: boolean | null;
}

interface SubscriptionPaymentProps {
  selectedPlan: SubscriptionPlan;
  workspaceId: string;
  handlePaymentButton: (paymentStatus: string) => void;
  handleBackButton: () => void;
}

export const SubscriptionPayment: FC<SubscriptionPaymentProps> = ({
  selectedPlan,
  workspaceId,
  handlePaymentButton,
  handleBackButton,
}) => {
  const stripePromise = loadStripe(env.VITE_STRIPE_API_KEY);
  const { price, currency } = selectedPlan;
  const formatPrice = useCallback((p: number, c?: string | null) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: c ?? 'usd',
      minimumFractionDigits: 0,
    }).format(p / 100);
  }, []);

  const [stripeResult] = useGetStripePaymentIntentInfoQuery({
    variables: { priceId: selectedPlan.id, workspaceId },
  });

  const clientSecret =
    stripeResult.data?.getStripePaymentIntentInfo?.clientSecret || '';

  const formatedDate = format(new Date(), 'd MMMM y');

  const stripeOptions = {
    clientSecret: clientSecret,
    // appearance: {
    //   variables: {
    //     fontSizeBase: '13px',
    //   },
    // },
    onComplete: () => {
      handlePaymentButton('success');
    },
  };

  return (
    <div>
      <Styled.SelectedPlanContainer>
        <Styled.PlanDescriptionPayment>
          After clicking Confirm, your credit card will be charged{' '}
          <Styled.Label>{formatPrice(price, currency)}</Styled.Label> starting{' '}
          <Styled.Label>{formatedDate}</Styled.Label>, billed monthly
        </Styled.PlanDescriptionPayment>
        <Styled.PlanDescriptionPayment>
          <Divider />
        </Styled.PlanDescriptionPayment>
        <Styled.PlanDetailsPayment>
          <Styled.Label>Editors</Styled.Label>
          <p>
            {selectedPlan.seats}{' '}
            {selectedPlan.seats && selectedPlan.seats > 1 ? 'seats' : 'seat'}
          </p>
          <Styled.Label>Price per seat</Styled.Label>
          <p>{formatPrice(selectedPlan.pricePerSeat ?? 0, currency) ?? '-'}</p>
          <Styled.Label>AI Credits</Styled.Label>
          <p>{selectedPlan.credits}</p>
          <Styled.Label>Queries</Styled.Label>
          <p>{selectedPlan.queries}</p>
          <Styled.Label>Storage</Styled.Label>
          <p>{selectedPlan.storage}MB</p>
          <Styled.Label>Document guests</Styled.Label>
          <p>{selectedPlan.documentGuests ? '\u2714' : '-'}</p>
          <Styled.Label>Publish Controls</Styled.Label>
          <p>{selectedPlan.publishingControls ? '\u2714' : '-'}</p>
        </Styled.PlanDetailsPayment>
      </Styled.SelectedPlanContainer>
      <Styled.PaymentMethodTitle>Payment Method</Styled.PaymentMethodTitle>
      <Styled.PaymentFormWrapper>
        <EmbeddedCheckoutProvider
          stripe={stripePromise}
          options={stripeOptions}
        >
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
        {/* <Elements stripe={stripePromise} options={stripeOptions}>
          <SubscriptionPaymentForm
            handlePaymentButton={handlePaymentButton}
            clientSecret={stripeOptions.clientSecret || ''}
            handleBackButton={handleBackButton}
          />
        </Elements> */}
      </Styled.PaymentFormWrapper>
    </div>
  );
};
