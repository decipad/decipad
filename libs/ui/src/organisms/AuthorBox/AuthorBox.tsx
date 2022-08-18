import { css } from '@emotion/react';
import { FC } from 'react';
import { grey200, mediumShadow, p12Regular, p14Medium } from '../../primitives';

const wrapperStyles = css(mediumShadow.rgba, {
  width: '208px',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: grey200.rgb,
  borderRadius: '8px',
  padding: '6px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
});

const authorTitle = css(p14Medium, {});
const description = css(p12Regular, {});

export interface AuthorBoxProps {}

export const AuthorBox = (): ReturnType<FC> => {
  return (
    <div css={wrapperStyles}>
      <p css={authorTitle}>John Costa</p>
      <p css={description}>Hello World</p>
    </div>
  );
};
