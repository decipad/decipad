/* eslint decipad/css-prop-named-variable: 0 */

import { css, keyframes } from '@emotion/react';
import { cssVar, p13Medium } from '../../primitives';
import { EventMessage } from '@decipad/react-contexts';
import { useEffect, useRef, useState } from 'react';

const wrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  height: 24,
  marginLeft: 32,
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

const useTypewriter = (text: string, typingSpeed: number = 100): string => {
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    const intervalId = setInterval(() => {
      setTypedText((oldTypedText) => {
        if (oldTypedText.length < text.length) {
          return text.substring(0, oldTypedText.length + 1);
        }
        clearInterval(intervalId);
        return oldTypedText;
      });
    }, typingSpeed);
    return () => clearInterval(intervalId);
  }, [text, typingSpeed]);

  return typedText;
};

type Props = {
  readonly message: EventMessage;
};

export const ChatEventMessage: React.FC<Props> = ({ message }) => {
  const { content, id } = message;
  const pathRef = useRef<SVGPathElement>(null);
  const typedText = useTypewriter(content || '', 20);
  return (
    <div css={wrapperStyles}>
      <div css={iconStyles}>
        {/* <Sparkles /> */}
        <svg
          key={id}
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
      <p css={contentStyles}>{typedText}</p>
    </div>
  );
};
