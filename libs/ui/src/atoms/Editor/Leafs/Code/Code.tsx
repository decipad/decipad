import { FC } from 'react';
import { css } from '@emotion/react';
import { code, cssVar } from '../../../../primitives';

const codeStyles = css(code, {
  borderRadius: '100vmax',
  backgroundColor: cssVar('highlightColor'),
  padding: '6px 12px',
  margin: '0 6px',
});

export const CodeLeaf: FC = ({ children }) => {
  return <code css={codeStyles}>{children}</code>;
};
