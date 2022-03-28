import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { codeBlock } from '../../styles';

const styles = css(codeBlock.variableStyles, {
  padding: '4px 8px',
  borderRadius: '8px',
});
/**
 * When the variable is missing, CodeVariable is still used but it looks like plain text.
 * Removing the CodeVariable entirely modifies the DOM tree and screws up editing
 */
const variableMissingStyles = css({});

interface CodeVariableProps {
  readonly children: ReactNode;
  readonly variableExists?: boolean;
}

export const CodeVariable = ({
  children,
  variableExists = true,
}: CodeVariableProps): ReturnType<React.FC> => {
  return (
    <span css={variableExists ? styles : variableMissingStyles}>
      {children}
    </span>
  );
};
