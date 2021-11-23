import { FC } from 'react';
import { css } from '@emotion/react';

const styles = css({
  textDecoration: 'line-through',
});

export const StrikethroughLeaf: FC = ({ children }) => {
  return <span css={styles}>{children}</span>;
};
