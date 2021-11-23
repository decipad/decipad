import { FC } from 'react';
import { css } from '@emotion/react';

const styles = css({
  fontStyle: 'italic',
});

export const ItalicLeaf: FC = ({ children }) => {
  return <span css={styles}>{children}</span>;
};
