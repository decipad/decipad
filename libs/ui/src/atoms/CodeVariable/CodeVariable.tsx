import { css } from '@emotion/react';
import React, { ReactNode } from 'react';
import { codeBlock } from '../../styles';

const styles = css(codeBlock.variableStyles, {
  padding: '4px 8px',
  borderRadius: '8px',
});

interface CodeVariableProps {
  readonly children: ReactNode;
  readonly variableMissing?: boolean;
  readonly onClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
}
export const CodeVariable = ({
  children,
  variableMissing = false,
  onClick,
}: CodeVariableProps): ReturnType<React.FC> => {
  return (
    <span css={variableMissing ? null : styles} onClick={onClick}>
      {children}
    </span>
  );
};
