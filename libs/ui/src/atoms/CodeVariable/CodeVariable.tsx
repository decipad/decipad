import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { codeBlock } from '../../styles';

// default style
const styleTeal = css(codeBlock.variableStyles, {
  padding: '4px 8px',
  borderRadius: '8px',
});

const styles = [
  // codeBlock.variableStylesGrey,
  codeBlock.variableStylesTeal,
  // codeBlock.variableStylesBrand,
  codeBlock.variableStylesPurple,
  codeBlock.variableStylesRed,
  codeBlock.variableStylesOrange,
  codeBlock.variableStylesBlue,
].map((c) =>
  css(c, {
    padding: '4px 8px',
    borderRadius: '8px',
  })
);

// simple, non secure hashing function
/* eslint-disable no-bitwise */
const strHashCode = (str: string | undefined) => {
  if (!str || typeof str !== 'string') return 0;
  let result = 0;
  for (let i = 0; i < str.length; i += 1) {
    result = ((result << 5) - result + str.charCodeAt(i)) | 0;
    result &= result;
  }
  return result;
};
/* eslint-enable no-bitwise */
const styleChoices = styles.length;

interface CodeVariableProps {
  readonly children: ReactNode;
  readonly text?: string;
}

export const CodeVariable = ({
  children,
  text,
}: CodeVariableProps): ReturnType<React.FC> => {
  const style = styles[strHashCode(text) % styleChoices] ?? styleTeal;
  return <span css={style}>{children}</span>;
};
