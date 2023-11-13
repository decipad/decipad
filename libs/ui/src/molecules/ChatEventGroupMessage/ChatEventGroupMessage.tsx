/* eslint decipad/css-prop-named-variable: 0 */

import { css, keyframes } from '@emotion/react';
import { cssVar, p13Medium } from '../../primitives';
import { MessageStatus, SingleEvent } from '@decipad/react-contexts';
import { useRef } from 'react';
import { Sparkles } from '../../icons';

const wrapperStyles = css({
  display: 'flex',
  flexDirection: 'column',
  padding: '12px',
  width: '100%',
});

const headerStyles = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 4,
});

const titleStyles = css({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
});

const titleIconStyles = css({
  width: 20,
  height: 20,
  flexShrink: 0,
});

const titleLabelStyles = css(p13Medium, {
  color: cssVar('textDefault'),
  margin: 0,
  padding: 0,
});

const collapseButtonStyles = css({
  display: 'flex',
});

const eventWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  height: 24,
});

const drawLine = keyframes`
  to {
    stroke-dasharray: 64, 0;
  }
`;

const iconStyles = css({
  width: 24,
  height: 32,
  flexShrink: 0,

  svg: {
    // width: 20,
    // height: 20,
    transform: 'translate(-4px, -14px)',

    path: {
      stroke: cssVar('textDisabled'),
      strokeDasharray: '0, 64',
      animation: `${drawLine} 900ms ease forwards`,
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
  readonly label: string | null;
  readonly status: MessageStatus;
  readonly events: SingleEvent[];
};

export const ChatEventGroupMessage: React.FC<Props> = ({
  label,
  status,
  events,
}) => {
  const pathRef = useRef<SVGPathElement>(null);

  return (
    <div css={wrapperStyles}>
      <div css={headerStyles}>
        <div css={titleStyles}>
          <div css={titleIconStyles}>
            <Sparkles />
          </div>
          <p css={titleLabelStyles}>{label} {status}</p>
          <button css={collapseButtonStyles}>Collapse</button>
        </div>
      </div>
      {events.map((event) => (
        // TODO: Add an id to event to use as key
        <div css={eventWrapperStyles} key={event.content}>
          <div css={iconStyles}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="32"
              viewBox="0 0 24 32"
              fill="none"
            >
              <path
                ref={pathRef}
                d="M3 2V25C3 27.2091 4.79086 29 7 29H22"
                stroke-width="1.25"
              />
            </svg>
          </div>
          <p css={contentStyles}>{event.content}</p>
        </div>
      ))}
    </div>
  );
};
