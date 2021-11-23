import { FC } from 'react';
import { css } from '@emotion/react';
import { h1 } from '../../../../primitives';

const styles = css(h1, {
  padding: '16px 0',
});

export const SubtitleElement: FC = ({ children }) => {
  return <h2 css={styles}>{children}</h2>;
};
