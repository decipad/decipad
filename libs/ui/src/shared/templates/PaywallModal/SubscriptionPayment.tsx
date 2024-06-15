import {
  FC,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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
import { getLatestWorkspace } from './helpers';
import { useClient } from 'urql';
import {
  GetWorkspacesWithSharedNotebooksDocument,
  GetWorkspacesWithSharedNotebooksQuery,
  GetWorkspacesWithSharedNotebooksQueryVariables,
} from '@decipad/graphql-client';

export const SubscriptionPayment: FC = () => {
  const { cs, workspaceId, plan, newWorkspace } = useParams();
  const navigate = useNavigate();
  const { setIsUpgradeWorkspaceModalOpen } = useCurrentWorkspaceStore();
  const clientEvent = useContext(ClientEventsContext);
  const [shouldNavigate, setShouldNavigate] = useState(false);
  const [isPollingData, setIsPollingData] = useState(false);
  const isFetching = useRef(false);
  const [intervalId, setIntervalId] = useState<NodeJS.Timer | null>(null);
  const client = useClient();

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

  const onExecuteGetWSNoNotebooksQuery = useCallback(() => {
    if (isFetching.current) {
      return;
    }

    isFetching.current = true;

    client
      .query<
        GetWorkspacesWithSharedNotebooksQuery,
        GetWorkspacesWithSharedNotebooksQueryVariables
      >(
        GetWorkspacesWithSharedNotebooksDocument,
        {},
        { requestPolicy: 'network-only' }
      )
      .toPromise()
      .then(({ data }) => {
        isFetching.current = false;
        const wsId = getLatestWorkspace(data?.workspaces ?? []);
        navigate(workspaces({}).workspace({ workspaceId: wsId }).$);
      });
  }, [client, navigate]);

  useEffect(() => {
    if (!isPollingData) {
      if (intervalId != null) {
        clearInterval(intervalId);
      }
      return;
    }

    if (!intervalId) {
      setIntervalId(
        setInterval(() => {
          if (newWorkspace) {
            onExecuteGetWSNoNotebooksQuery();
          } else {
            navigate(-1);
          }
        }, 2000)
      );
    }

    return () => {
      if (intervalId != null) {
        clearInterval(intervalId);
      }
    };
  }, [
    newWorkspace,
    isPollingData,
    intervalId,
    onExecuteGetWSNoNotebooksQuery,
    navigate,
  ]);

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
      setIsPollingData(true);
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
