import { css } from '@emotion/react';
import { FC } from 'react';
import { grey200, p14Regular, p16Bold } from '../../primitives';

const wrapperStyles = css({
  width: '208px',
  borderWidth: '1px',
  borderStyle: 'solid',
  borderColor: grey200.rgb,
  borderRadius: '8px',
  padding: '8px',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  backgroundColor: '#FFFFFF',
});

const authorTitle = css(p16Bold, {});
const description = css(p14Regular, {
  wordWrap: 'break-word',
});

export interface AuthorBoxProps {}

export const AuthorBox = (): ReturnType<FC> => {
  return (
    <div css={{ padding: 8 }}>
      <div css={wrapperStyles}>
        <p css={authorTitle}>John Costa</p>
        <p css={description}>
          Lorem ipsum dolor sit amet, officia excepteur ex fugiat reprehenderit
          enim labore culpa sint ad nisi Lorem pariatur mollit ex esse
          exercitation amet. Nisi anim cupidatat excepteur officia.
        </p>
      </div>
    </div>
  );
};
