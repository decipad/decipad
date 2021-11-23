import { FC } from 'react';
import { css } from '@emotion/react';

const styles = css({
  fontWeight: 'bold',
});

export const BoldLeaf: FC = ({ children }) => {
  return <span css={styles}>{children}</span>;
};
