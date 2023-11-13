/* eslint decipad/css-prop-named-variable: 0 */

import { css } from '@emotion/react';
import { cssVar, p13Medium } from '../../primitives';
import { EventMessage } from '@decipad/react-contexts';
import { Sparkles } from '../../icons';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  height: 24,
  marginLeft: 32,
});

const iconStyles = css({
  width: 24,
  height: 24,
  flexShrink: 0,

  svg: {
    width: 20,
    height: 20,

    path: {
      stroke: cssVar('textDisabled'),
    },
  },
});

const contentStyles = css(p13Medium, {
  width: '100%',
  lineHeight: '20px',
  color: cssVar('textDisabled'),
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
