import { FC } from 'react';
import * as Styled from './styles';
import {
  //Elements,
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from '@stripe/react-stripe-js';
import { env } from '@decipad/utils';
import { loadStripe } from '@stripe/stripe-js';
import { useGetStripeCheckoutSessionInfoQuery } from '@decipad/graphql-client';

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
}) => {
  const stripePromise = loadStripe(env.VITE_STRIPE_API_KEY);

  const [stripeResult] = useGetStripeCheckoutSessionInfoQuery({
    variables: { priceId: selectedPlan.id, workspaceId },
  });

  const clientSecret =
    stripeResult.data?.getStripeCheckoutSessionInfo?.clientSecret || '';
  const stripeOptions = {
    clientSecret,
    onComplete: () => {
      handlePaymentButton('success');
    },
  };

  return (
    <Styled.PaymentFormWrapper>
      <EmbeddedCheckoutProvider stripe={stripePromise} options={stripeOptions}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </Styled.PaymentFormWrapper>
  );
};
