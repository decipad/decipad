import {
  useGetCreditsPlansQuery,
  useGetNotebookMetaQuery,
} from '@decipad/graphql-client';
import { notebooks, useRouteParams } from '@decipad/routing';
import styled from '@emotion/styled';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { ClosableModal } from '../../organisms';
import { cssVar, p14Regular, p18Medium } from '../../primitives';
import { AddCreditsPaymentComponent } from './AddCreditsPaymentComponent';

type AddCreditsModalProps = {
  closeAction: () => void;
  nrOfCredits: number;
  resourceId?: string;
};

const WrapperAddCreditsModal: React.FC<AddCreditsModalProps> = ({
  closeAction,
  nrOfCredits,
}) => {
  const { notebook } = useRouteParams(notebooks({}).notebook);
  const [meta] = useGetNotebookMetaQuery({
    variables: { id: notebook.id },
  });
  const workspaceId = meta.data?.getPadById?.workspace?.id ?? '';

  return (
    <AddCreditsPaymentComponent
      resourceId={workspaceId}
      closeAction={closeAction}
      nrOfCredits={nrOfCredits}
    />
  );
};

export const AddCreditsModal: React.FC<AddCreditsModalProps> = ({
  closeAction,
  resourceId,
}) => {
  const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_API_KEY || '');
  const [creditsPlans] = useGetCreditsPlansQuery();
  const data = creditsPlans.data?.getCreditsPlans;
  const defaultPlan = data?.plans.find((p) => p.isDefault);
  const defaultPrice = Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: defaultPlan?.currency ?? 'usd',
  }).format((defaultPlan?.price ?? 0) / 100);

  return (
    <ClosableModal
      title={data?.title ?? ''}
      Heading="h2"
      closeAction={closeAction}
    >
      <ModalWrapper>
        <ModalSubtitle>
          <p>{defaultPlan?.nrOfCredits} Credits</p>
          <p>{defaultPrice}</p>
        </ModalSubtitle>
        <p css={p14Regular}>{defaultPlan?.description}</p>
      </ModalWrapper>
      <StripeWrapper>
        <Elements stripe={stripePromise}>
          {resourceId && (
            <AddCreditsPaymentComponent
              resourceId={resourceId}
              closeAction={closeAction}
              nrOfCredits={defaultPlan?.nrOfCredits ?? 0}
            />
          )}
          {!resourceId && (
            <WrapperAddCreditsModal
              closeAction={closeAction}
              nrOfCredits={defaultPlan?.nrOfCredits ?? 0}
            />
          )}
        </Elements>
      </StripeWrapper>
    </ClosableModal>
  );
};

const ModalSubtitle = styled.div(p18Medium, {
  display: 'flex',
  justifyContent: 'space-between',
  marginBottom: '8px',
});

const ModalWrapper = styled.div({
  borderRadius: '12px',
  border: `1px solid ${cssVar('borderSubdued')}`,
  padding: '20px',
});

const StripeWrapper = styled.div({
  marginTop: '16px',
});
