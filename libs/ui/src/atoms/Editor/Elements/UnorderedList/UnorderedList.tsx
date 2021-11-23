import { FC } from 'react';
import { css } from '@emotion/react';

const listStyles = css({
  listStyleType: 'disc',
  paddingLeft: '1.25rem',
  lineHeight: '1.75',
});

export const UnorderedListElement: FC = ({ children }) => {
  return <ul css={listStyles}>{children}</ul>;
};
