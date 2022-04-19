import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { grey300, p88Medium } from '../../primitives';

const styles = css(p88Medium, {
  border: `1px solid ${grey300.rgb}`,
  borderRadius: '8px',
  maxWidth: `324px`,
  padding: '36px 8px 10px',
});

interface ResultProps {
  children: ReactNode;
}

export const Result = ({ children }: ResultProps): ReturnType<FC> => {
  return <div css={styles}>{children}</div>;
};
