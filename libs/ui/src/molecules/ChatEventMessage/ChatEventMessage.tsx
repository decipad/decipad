/* eslint decipad/css-prop-named-variable: 0 */

import { css } from '@emotion/react';
import { cssVar, p13Medium } from '../../primitives';
import { Sparkles } from '../../icons';
import { EventMessage } from '@decipad/react-contexts';

const wrapperStyles = css({
  display: 'flex',
  padding: '4px 8px',
  marginLeft: 32,
  gap: 2,
});

const iconStyles = css({
  width: 20,
  height: 20,
  flexShrink: 0,

  svg: {
    width: 18,
    height: 18,

    path: {
      stroke: cssVar('textSubdued'),
    },
  },
});

const contentStyles = css(p13Medium, {
  width: '100%',
  lineHeight: '20px',
  color: cssVar('textSubdued'),
  margin: 0,
  padding: 0,
});

type Props = {
  readonly message: EventMessage;
};

export const ChatEventMessage: React.FC<Props> = ({ message }) => {
  const { content } = message;
  return (
    <div css={wrapperStyles}>
      <div css={iconStyles}>
        <Sparkles />
      </div>
      <p css={contentStyles}>{content}</p>
    </div>
  );
};
