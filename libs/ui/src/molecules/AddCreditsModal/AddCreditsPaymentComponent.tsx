import { css } from '@emotion/react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { Button } from '../../atoms';
import { useUpdateResourceQuotaLimitMutation } from '@decipad/graphql-client';
import { useCallback } from 'react';

type AddCreditsPaymentComponentProps = {
  resourceId: string;
};

export const AddCreditsPaymentComponent: React.FC<
  AddCreditsPaymentComponentProps
> = ({ resourceId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [, UpdateResourceQuotaLimit] = useUpdateResourceQuotaLimitMutation();

  const updateQueryExecutionCount = useCallback(
    async (paymentMethodId: string) => {
      return UpdateResourceQuotaLimit({
        resourceType: 'workspaces',
        resourceId,
        paymentMethodId,
      });
    },
    [resourceId, UpdateResourceQuotaLimit]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }
    const card = elements.getElement(CardElement);

    // Create a PaymentMethod using the card element
    if (card) {
      const result = await stripe.createPaymentMethod({
        type: 'card',
        card,
      });

      if (result.error) {
        console.error(result.error.message);
      } else {
        const newCreditsLimitResult = await updateQueryExecutionCount(
          result.paymentMethod.id
        );

        if (newCreditsLimitResult.data) {
          const newLimit =
            newCreditsLimitResult.data.updateExtraAiAllowance?.newQuotaLimit;

          // update store
        }
        // newCreditsLimit.data

        //console.log('new: ', x);
      }
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <CardElement />
        <Button
          // onClick={onClickAddMore}
          type="primaryBrand"
          styles={buyNowButtonStyles}
        >
          Buy Now
        </Button>
      </form>
    </div>
  );
};

const buyNowButtonStyles = css({
  marginTop: '20px',
  width: '100%',
});
