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

const styleChoices = styles.length;

interface CodeVariableProps {
  readonly children: ReactNode;
  readonly text?: string;
}

export const CodeVariable = ({
  children,
  text,
}: CodeVariableProps): ReturnType<React.FC> => {
  const style = styles[text.length % styleChoices] ?? styleTeal;
  return <span css={style}>{children}</span>;
};
