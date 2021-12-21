import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { code, codeBubbleBackground, codeBubbleText } from '../../primitives';
import { SlateLeafProps } from '../../utils';

const styles = css(code, {
  color: codeBubbleText.rgb,
  backgroundColor: codeBubbleBackground.rgb,
  borderRadius: '8px',
  padding: '4px 8px',
});

interface CodeVariableProps extends SlateLeafProps {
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
