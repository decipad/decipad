import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { Number } from '../../icons';
import { codeBlock } from '../../styles';

const styles = css(codeBlock.codeLineVariableStyles, {
  margin: '6px 0',
  padding: '4px 8px',
  borderRadius: '8px',
});

const inlineStyles = css({
  display: 'inline-flex',
  height: 'fit-content',
  verticalAlign: 'top',
  gap: '4px',
  userSelect: 'none',
});

const iconWrapperStyles = css({
  cursor: 'pointer',
  alignSelf: 'center',
  '> svg': {
    height: '16px',
    width: '16px',
  },
});
interface CodeVariableProps {
  readonly children: ReactNode;
  readonly variableMissing?: boolean;
}

export const CodeVariable = ({
  children,
  variableMissing = false,
}: CodeVariableProps): ReturnType<React.FC> => {
  return (
    <span
      css={[
        variableMissing ? null : styles,
        variableMissing ? null : inlineStyles,
      ]}
    >
      <span
        css={variableMissing ? null : iconWrapperStyles}
        contentEditable={false}
      >
        {variableMissing ? null : <Number />}
      </span>
      <span>{children}</span>
    </span>
  );
};
