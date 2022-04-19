import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { Refresh } from '../../icons';
import { baseSwatches, OpaqueColor } from '../../primitives';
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

type InlineVariableProps = {
  readonly children: ReactNode;
  readonly color?: OpaqueColor;
  readonly Icon?: () => ReturnType<FC>;
};

export const InlineVariable = ({
  children,
  color = baseSwatches.Catskill,
  Icon = Refresh,
}: InlineVariableProps): ReturnType<React.FC> => {
  return (
    <code css={[styles, inlineStyles, { backgroundColor: color.rgb }]}>
      <span css={iconWrapperStyles} contentEditable={false}>
        <Icon />
      </span>
      <span>{children}</span>
    </code>
  );
};
