/* eslint decipad/css-prop-named-variable: 0 */

import { css } from '@emotion/react';
import { cssVar, p13Medium } from '../../primitives';
import { EventMessage, MessageStatus } from '@decipad/react-contexts';
import { Sparkles, Warning } from '../../icons';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  padding: 8,
  margin: '8px 0px',
  marginLeft: 32,
  gap: 8,
  borderRadius: 12,
  boxShadow: `inset 0px 0px 0px 1px ${cssVar('borderDefault')}`,
});

const iconStyles = css({
  width: 20,
  height: 20,
  flexShrink: 0,
  backgroundColor: cssVar('backgroundHeavy'),
  borderRadius: 4,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  svg: {
    width: 16,
    height: 16,

    path: {
      stroke: cssVar('textSubdued'),
    },
  },
});

const contentStyles = css(p13Medium, {
  color: cssVar('textSubdued'),
  margin: 0,
  padding: 0,
});

type Props = {
  readonly message: EventMessage;
};

const messageMeta = (status: MessageStatus) => {
  switch (status) {
    case 'pending':
      return {
        icon: <Sparkles />,
      };
    case 'error':
      return {
        icon: <Warning />,
      };
    case 'success':
      return {
        icon: <Sparkles />,
      };
    default:
      return {
        icon: <Sparkles />,
      };
  }
};

export const ChatEventMessage: React.FC<Props> = ({ message }) => {
  const { content, status } = message;

  return (
    <div css={wrapperStyles}>
      <div css={iconStyles}>{messageMeta(status).icon}</div>
      <p css={contentStyles}>{content}</p>
    </div>
  );
};
