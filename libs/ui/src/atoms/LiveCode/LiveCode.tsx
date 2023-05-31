import { css } from '@emotion/react';
import { ReactNode } from 'react';

type LiveCodeProps = {
  readonly children?: ReactNode;
  readonly error?: Error;
  readonly loading?: boolean;
};

export const LiveCode = ({
  children,
  error = undefined,
  loading = false,
}: LiveCodeProps) => {
  return <div css={liveCodeWrapperStyles}>{children}</div>;
};

const liveCodeWrapperStyles = css({
  padding: '2px 4px 2px 2px',
  gap: 2,

  width: 'fit-content',
  height: 20,

  background: '#FFEA8E',
  borderRadius: 4,
});
