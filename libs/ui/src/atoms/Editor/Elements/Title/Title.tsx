import { FC } from 'react';
import { css } from '@emotion/react';
import { cssVar, display } from '../../../../primitives';

const styles = css(display, {
  borderBottom: '1px solid',
  borderColor: cssVar('highlightColor'),
  paddingBottom: '24px',
  marginBottom: '16px',
});

export const TitleElement: FC = ({ children }) => {
  // TODO type root better and make optional
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return <h1 css={styles}>{children}</h1>;
};
