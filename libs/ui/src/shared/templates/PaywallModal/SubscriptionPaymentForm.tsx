import { FC, FormEventHandler, useState } from 'react';
import {
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { Button } from '../../atoms';
import * as Styled from './styles';

interface SubscriptionPaymentFormProps {
  handlePaymentButton: (status: string) => void;
  handleBackButton: () => void;
  clientSecret: string;
}

export const SubscriptionPaymentForm: FC<SubscriptionPaymentFormProps> = ({
  clientSecret,
  handlePaymentButton,
  handleBackButton,
}) => {
  // const [loading, setLoadingState] = useState(false);

  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<undefined | string>(
    undefined
  );

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    const { error: submitError } = await elements.submit();
    if (submitError) {
      // Show error to your customer
      setErrorMessage(submitError.message);
      return;
    }

    const paymentResult = await stripe.confirmPayment({
      elements,
      clientSecret,
      redirect: 'if_required',
    });

    console.log('payment: ', paymentResult);

    if (paymentResult.error) {
      handlePaymentButton('error');
    } else {
      handlePaymentButton('success');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <Styled.ButtonContainer>
        <Button
          type="primaryBrand"
          sameTab={true} // change this to false if you want to work on payments locally
          testId="paywall_upgrade_pro"
        >
          Confirm and Upgrade
        </Button>

        <Button type="secondary" onClick={handleBackButton}>
          Back
        </Button>
      </Styled.ButtonContainer>
      {errorMessage}
    </form>
  );
};
