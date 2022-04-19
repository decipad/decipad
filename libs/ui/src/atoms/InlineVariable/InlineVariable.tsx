import { css } from '@emotion/react';
import { ReactNode } from 'react';
import { Refresh } from '../../icons';
import { codeBlock } from '../../styles';

const styles = css(codeBlock.variableStyles, {
  margin: '0 6px',
  padding: '4px 8px',
  borderRadius: '8px',
});

const inlineStyles = css({
  display: 'inline-flex',
  verticalAlign: 'middle',
  width: 'auto',
  gap: '4px',
  userSelect: 'none',
});

const iconWrapperStyles = css({
  cursor: 'pointer',
  alignSelf: 'center',
  height: '16px',
  width: '16px',
  display: 'grid',
});

interface CodeProps {
  readonly children: ReactNode;
}
export const InlineVariable = ({
  children,
}: CodeProps): ReturnType<React.FC> => {
  return (
    <code css={[styles, inlineStyles]}>
      <span css={iconWrapperStyles} contentEditable={false}>
        <Refresh />
      </span>
      <span>{children}</span>
    </code>
  );
};
