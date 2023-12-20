import styled from '@emotion/styled';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useNavigate } from 'react-router-dom';
import { ClosableModal } from '../../organisms';
import { cssVar, p14Regular, p18Medium } from '../../primitives';
import { AddCreditsPaymentComponent } from './AddCreditsPaymentComponent';

type AddCreditsModalProps = {
  closeAction: () => void;
  resourceId: string;
};

export const AddCreditsModal: React.FC<AddCreditsModalProps> = ({
  closeAction,
  resourceId,
}) => {
  const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_API_KEY || '');

  return (
    <ClosableModal
      title="Add AI Credits"
      Heading="h2"
      closeAction={closeAction}
    >
      <ModalWrapper>
        <ModalSubtitle>
          <p>500 Credits</p>
          <p>$10</p>
        </ModalSubtitle>
        <p css={p14Regular}>Add 500 credits to your workspace</p>
      </ModalWrapper>
      <StripeWrapper>
        <Elements stripe={stripePromise}>
          <AddCreditsPaymentComponent
            resourceId={resourceId}
            closeAction={closeAction}
          />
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
