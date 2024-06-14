import { FC, useContext, useEffect, useMemo, useState } from 'react';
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
import { workspaces } from '@decipad/routing';

export const SubscriptionPayment: FC = () => {
  const { cs, workspaceId, plan, newWorkspace } = useParams();
  const navigate = useNavigate();
  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();
  const clientEvent = useContext(ClientEventsContext);
  const [shouldNavigate, setShouldNavigate] = useState(false);

  const stripePromise = loadStripe(env.VITE_STRIPE_API_KEY);

  useEffect(() => {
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
  }, [setIsUpgradeWorkspaceModalOpen, clientEvent]);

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
        setShouldNavigate(true);
      },
    }),
    [cs, workspaceId, plan]
  );

  useEffect(() => {
    if (shouldNavigate) {
      if (newWorkspace && workspaceId) {
        navigate(workspaces({}).workspace({ workspaceId }).$);
      } else {
        navigate(-1);
      }
    }
  }, [shouldNavigate, newWorkspace, workspaceId, navigate]);

  return (
    <Styled.PaymentFormWrapper>
      <EmbeddedCheckoutProvider stripe={stripePromise} options={stripeOptions}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </Styled.PaymentFormWrapper>
  );
};
