import { FC, useCallback } from 'react';
import { Button } from '../../atoms';
import * as Styled from './styles';

interface AfterSubscriptionPaymentProps {
  currentPlan: SubscriptionPlan;
  handleContinueButton: () => void;
  handleBackButton: () => void;
}

interface SubscriptionPlan {
  id: string;
  key: string;
  title?: string | null;
  price: number;
  pricePerSeat?: number | null;
  currency?: string | null;
  description?: string | null;
  documentGuests?: boolean | null;
  publishingControls?: boolean | null;
  credits?: number | null;
  seats?: number | null;
  queries?: number | null;
  storage?: number | null;
}

export const AfterSubscriptionPayment: FC<AfterSubscriptionPaymentProps> = ({
  currentPlan,
  handleContinueButton,
  handleBackButton,
}) => {
  const formatPrice = useCallback((price: number, currency: string = 'usd') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(price / 100);
  }, []);

  return (
    <div>
      <Styled.PlanConfirmationDescription>
        Payment received, thank you! You’ve been upgraded to Personal Plan.
        Manage your plan, members, credits, and other settings in the Plan and
        Billing page.
      </Styled.PlanConfirmationDescription>
      <Styled.PaymentMethodTitle>What's included</Styled.PaymentMethodTitle>
      <Styled.PlanConfirmationDetails>
        <Styled.Label>Editors</Styled.Label>
        <p>
          {currentPlan.seats}{' '}
          {currentPlan.seats && currentPlan.seats > 1 ? 'seats' : 'seat'}
        </p>
        <Styled.Label>Price per seat</Styled.Label>
        <p>
          {formatPrice(
            currentPlan.pricePerSeat ?? 0,
            currentPlan.currency || ''
          ) ?? '-'}
        </p>
        <Styled.Label>AI Credits</Styled.Label>
        <p>{currentPlan.credits}</p>
        <Styled.Label>Queries</Styled.Label>
        <p>{currentPlan.queries}</p>
        <Styled.Label>Storage</Styled.Label>
        <p>{currentPlan.storage}MB</p>
        <Styled.Label>Document guests</Styled.Label>
        <p>{currentPlan.documentGuests ? '\u2714' : '-'}</p>
        <Styled.Label>Publish Controls</Styled.Label>
        <p>{currentPlan.publishingControls ? '\u2714' : '-'}</p>
      </Styled.PlanConfirmationDetails>
      <Styled.ButtonContainer>
        <Button type="primaryBrand" onClick={handleContinueButton}>
          Continue to billing
        </Button>

        {/* <Button type="secondary" onClick={handleBackButton}>
          Cancel
        </Button> */}
      </Styled.ButtonContainer>
    </div>
  );
};
