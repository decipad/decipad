import { css } from '@emotion/react';
import { FC } from 'react';
import { Placeholder } from '../../atoms';
import { ParagraphPlaceholder } from '../../molecules';
import { grey300 } from '../../primitives';

const wrapperStyles = css({
  maxWidth: '120ch',
  margin: '0 auto',
  paddingTop: '24px',
});

const titleStyles = css({
  display: 'grid',
  height: '40px',
  marginBottom: '24px',
  maxWidth: '300px',
});

const lineStyles = css({
  height: '1px',
  width: '100%',
  background: grey300.rgb,
  marginBottom: '12px',
});

export const EditorPlaceholder = (): ReturnType<FC> => {
  return (
    <div css={wrapperStyles}>
      <div css={titleStyles}>
        <Placeholder />
      </div>
      <div role="presentation" css={lineStyles} />
      <ParagraphPlaceholder />
    </div>
  );
};
