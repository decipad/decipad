import { FC } from 'react';
import { css } from '@emotion/react';

const styles = css({
  textDecoration: 'underline',
});

export const UnderlineLeaf: FC = ({ children }) => {
  return <span css={styles}>{children}</span>;
};
