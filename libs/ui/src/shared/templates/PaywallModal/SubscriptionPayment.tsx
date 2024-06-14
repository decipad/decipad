import { FC, useContext, useMemo } from 'react';
import * as Styled from './styles';
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { env } from '@decipad/client-env';
import { ClientEventsContext, getAnalytics } from '@decipad/client-events';
import { useCurrentWorkspaceStore } from '@decipad/react-contexts';
import { useNavigate, useParams } from 'react-router-dom';

export const SubscriptionPayment: FC = () => {
  const { cs, workspaceId, plan } = useParams();
  const navigate = useNavigate();
  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();
  const clientEvent = useContext(ClientEventsContext);

  const stripePromise = loadStripe(env.VITE_STRIPE_API_KEY);

  setIsUpgradeWorkspaceModalOpen(false);
  clientEvent({
    segmentEvent: {
      type: 'action',
      action: 'Checkout Modal Viewed',
      props: {
        analytics_source: 'frontend',
      },
    },
  });

  const stripeOptions = useMemo(
    () => ({
      clientSecret: cs,
      onComplete: () => {
        getAnalytics().then((analytics) =>
          analytics?.track('Purchase', {
            category: 'Subscription',
            subCategory: 'Plan',
            resource: {
              type: 'workspace',
              id: workspaceId,
            },
            plan,
          })
        );
        navigate(-1);
      },
    }),
    [cs, workspaceId, plan, navigate]
  );

  return (
    <Styled.PaymentFormWrapper>
      <EmbeddedCheckoutProvider stripe={stripePromise} options={stripeOptions}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </Styled.PaymentFormWrapper>
  );
};
