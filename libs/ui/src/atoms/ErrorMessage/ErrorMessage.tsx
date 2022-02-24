import { FC } from 'react';
import { css } from '@emotion/react';
import { red500 } from '../../primitives';

const errorStyles = css({
  color: red500.rgb,
  fontWeight: 'bold',
});

export const ErrorMessage = ({
  message,
}: {
  message: string;
}): ReturnType<FC> => <p css={errorStyles}>{message}</p>;
