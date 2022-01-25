import { FC } from 'react';
import { css } from '@emotion/react';
import { Info } from '../../icons';
import {
  codeErrorIconFill,
  setCssVar,
  p12Regular,
  p12Bold,
} from '../../primitives';
import { Tooltip } from '..';

const iconWrapperStyles = css({
  ...setCssVar('currentTextColor', codeErrorIconFill.rgb),

  cursor: 'pointer',

  alignSelf: 'center',
  display: 'inline-flex',
  '> svg': {
    height: '14px',
    width: '14px',
  },
});

const messageStyles = css({
  textAlign: 'center',
});

const detailMessageStyles = css(p12Bold, {
  textAlign: 'center',
  margin: '0.5rem',
});

const expectedStyles = css(p12Regular, {
  textAlign: 'center',
});

const urlStyles = css(p12Regular, {
  textDecoration: 'underline',
  margin: '0.5rem',
});

interface CodeErrorProps {
  message: string;
  url: string;
  detailMessage?: string;
  line: number;
  column: number;
  expected?: string[];
}

export const CodeError = ({
  message,
  detailMessage,
  line,
  column,
  expected,
  url,
}: CodeErrorProps): ReturnType<FC> => {
  const lineColString = `${line ? `line ${line}` : ''}${
    line && column ? ', ' : ''
  }${column ? `column ${column}` : ''}`;
  const userMessage = `${message}${
    (lineColString && ` at ${lineColString}`) || ''
  }`;
  return (
    <Tooltip
      trigger={
        <span css={iconWrapperStyles} title={message}>
          <Info />
        </span>
      }
    >
      <p css={messageStyles}>{userMessage}</p>
      {detailMessage && <p css={detailMessageStyles}>{detailMessage}</p>}
      {expected && <p css={expectedStyles}>{expected.join(', ')}</p>}
      <a css={urlStyles} href={url}>
        Check our docs
      </a>
    </Tooltip>
  );
};
