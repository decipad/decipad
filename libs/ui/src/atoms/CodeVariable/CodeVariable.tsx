import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { code, cssVar, setCssVar } from '../../primitives';
import { SlateElementProps } from '../../utils';

const styles = css(code, {
  ...setCssVar('normalTextColor', cssVar('strongTextColor')),
  background: '#DFFAE9',
  border: '1px solid #B3E5C6',
  borderRadius: '8px',
  padding: '4px 8px',
});

interface CodeVariableProps extends SlateElementProps {
  readonly children: ReactNode;
}

export const CodeVariable = ({
  children,
  slateAttrs,
}: CodeVariableProps): ReturnType<React.FC> => {
  return (
    <span css={styles} {...slateAttrs}>
      {children}
    </span>
  );
};
