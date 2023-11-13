/* eslint decipad/css-prop-named-variable: 0 */

import { css, keyframes } from '@emotion/react';
import { cssVar, p13Medium, p13Regular } from '../../primitives';
import { MessageStatus, SingleEvent } from '@decipad/react-contexts';
import { Sparkles } from '../../icons';

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  marginLeft: 32,
  gap: '2px',
  padding: '8px',
  borderRadius: 12,
  backgroundColor: cssVar('backgroundDefault'),
});

const headerStyles = css({
  position: 'relative',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  backgroundColor: cssVar('backgroundDefault'),
  marginBottom: 4,
  paddingBottom: 4,
  gap: 4,
  zIndex: 1,
});

const titleStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
});

const titleIconStyles = css({
  width: 20,
  height: 20,
  flexShrink: 0,
  backgroundColor: cssVar('backgroundHeavy'),
  borderRadius: 4,

  svg: {
    width: 20,
    height: 20,

    path: {
      stroke: cssVar('textSubdued'),
    },
  },
});

const titleLabelStyles = css(p13Medium, {
  color: cssVar('textSubdued'),
  margin: 0,
  padding: 0,
});

const collapseButtonStyles = css({
  display: 'flex',
});

const eventWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  height: 20,
});

const drawLine = keyframes`
  to {
    stroke-dasharray: 64, 0;
  }
`;

const iconStyles = css({
  width: 32,
  height: 32,
  flexShrink: 0,

  svg: {
    width: 32,
    height: 32,
    transform: 'translate(-6px, -12px)',

    path: {
      stroke: cssVar('textDisabled'),
      strokeDasharray: '0, 64',
      animation: `${drawLine} 900ms ease forwards`,
    },
  },
});

const contentStyles = css(p13Regular, {
  lineHeight: '20px',
  color: cssVar('textSubdued'),
  margin: '0px -6px',
  padding: '1px 4px',
  borderRadius: 4,

  '&:hover': {
    backgroundColor: cssVar('backgroundHeavy'),
    color: cssVar('textDefault'),
    cursor: 'pointer',
  },
});

type Props = {
  readonly label: string | null;
  readonly status: MessageStatus;
  readonly events: SingleEvent[];
};

export const ChatEventGroupMessage: React.FC<Props> = ({
  label,
  status,
  events,
}) => {
  return (
    <div css={wrapperStyles}>
      <div css={headerStyles}>
        <div css={titleStyles}>
          <div css={titleIconStyles}>
            <Sparkles />
          </div>
          <p css={titleLabelStyles}>
            {label} {status}
          </p>
          <button css={collapseButtonStyles}>Collapse</button>
        </div>
      </div>
      {events.map((event) => (
        // TODO: Add an id to event to use as key
        <div css={eventWrapperStyles} key={event.content}>
          <div css={iconStyles}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M8 0V12C8 13.1046 8.89543 14 10 14H13"
                strokeWidth="0.5"
              />
            </svg>
          </div>
          <p css={contentStyles}>{event.content}</p>
        </div>
      ))}
    </div>
  );
};
