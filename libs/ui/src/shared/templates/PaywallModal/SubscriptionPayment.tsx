import { FC, useCallback } from 'react';
import * as Styled from './styles';
import format from 'date-fns/format';

interface SubscriptionPlan {
  id: string;
  key: string;
  title?: string | null;
  price: number;
  currency?: string;
  description?: string | null;
  seats: number;
  pricePerSeat: number;
  credits: number;
  queries: number;
  storage?: number;
  documentGuests?: boolean;
  publishControls?: boolean;
}

interface SubscriptionPaymentProps {
  selectedPlan: SubscriptionPlan;
}

export const SubscriptionPayment: FC<SubscriptionPaymentProps> = ({
  selectedPlan,
}) => {
  const { price, currency } = selectedPlan;
  const formatPrice = useCallback((p: number, c: string = 'usd') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: c,
      minimumFractionDigits: 0,
    }).format(p / 100);
  }, []);

  const formatedDate = format(new Date(), 'd MMMM y');

  return (
    <Styled.SelectedPlanContainer>
      <Styled.PlanDescriptionPayment>
        After clicking Confirm, your credit card will be charged{' '}
        <Styled.Label>{formatPrice(price, currency)}</Styled.Label> starting{' '}
        <Styled.Label>{formatedDate}</Styled.Label>, billed monthly
      </Styled.PlanDescriptionPayment>
      <Styled.PlanDetailsPayment>
        <Styled.Label>Editors</Styled.Label>
        <p>
          {selectedPlan.seats} {selectedPlan.seats > 1 ? 'seats' : 'seat'}
        </p>
        <Styled.Label>Price per seat</Styled.Label>
        <p>{formatPrice(selectedPlan.pricePerSeat, currency) ?? '-'}</p>
        <Styled.Label>AI Credits</Styled.Label>
        <p>{selectedPlan.credits}</p>
        <Styled.Label>Queries</Styled.Label>
        <p>{selectedPlan.queries}</p>
        <Styled.Label>Storage</Styled.Label>
        <p>{selectedPlan.storage}MB</p>
        <Styled.Label>Document guests</Styled.Label>
        <p>{selectedPlan.documentGuests ? '\u2714' : '-'}</p>
        <Styled.Label>Publish Controls</Styled.Label>
        <p>{selectedPlan.publishControls ? '\u2714' : '-'}</p>
      </Styled.PlanDetailsPayment>
    </Styled.SelectedPlanContainer>
  );
};
