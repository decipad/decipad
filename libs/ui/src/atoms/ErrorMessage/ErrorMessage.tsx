import { FC } from 'react';
import { css } from '@emotion/react';

const errorStyles = css({
  color: '#f55',
  fontWeight: 'bold',
});

export const ErrorMessage = ({
  message,
}: {
  message: string;
}): ReturnType<FC> => <p css={errorStyles}>{message}</p>;
