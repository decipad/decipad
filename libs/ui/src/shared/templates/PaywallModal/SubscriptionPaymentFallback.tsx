import { css } from '@emotion/react';
import { FC } from 'react';
import { Spinner } from '../../atoms';

const SubscriptionPaymentFallbackStyle = css({
  display: 'flex',
  gap: '10px',
});

export const SubscriptionPaymentFallback: FC = () => {
  return (
    <div css={SubscriptionPaymentFallbackStyle}>
      Loading payment data..
      <Spinner />
    </div>
  );
};
