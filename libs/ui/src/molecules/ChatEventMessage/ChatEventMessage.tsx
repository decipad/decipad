/* eslint decipad/css-prop-named-variable: 0 */

import { css } from '@emotion/react';
import { cssVar, p13Medium } from '../../primitives';
import { EventMessage } from '@decipad/react-contexts';
import { useRef } from 'react';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  height: 24,
  marginLeft: 32,
});

const iconStyles = css({
  width: 24,
  height: 32,
  flexShrink: 0,

  svg: {
    // width: 20,
    // height: 20,
    transform: 'translate(-4px, -14px)',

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
  const pathRef = useRef<SVGPathElement>(null);
  return (
    <div css={wrapperStyles}>
      <div css={iconStyles}>
        {/* <Sparkles /> */}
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
            stroke-width="1.5"
          >
            <animate
              attributeName="stroke-dasharray"
              from={`0, ${pathRef.current?.getTotalLength()}`}
              to={`${pathRef.current?.getTotalLength()}, 0`}
              dur="1.5s"
              begin="0s"
              repeatCount={1}
            />
          </path>
        </svg>
      </div>
      <p css={contentStyles}>{content}</p>
    </div>
  );
};
