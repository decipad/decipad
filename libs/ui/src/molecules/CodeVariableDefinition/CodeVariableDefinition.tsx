import { SerializedType } from '@decipad/computer';
import { css } from '@emotion/react';
import { ReactNode, useMemo } from 'react';
import { CellValueType } from '@decipad/editor-types';
import { getTypeIcon } from '../../utils';
import { codeBlock } from '../../styles';
import { cssVar } from '../../primitives';
import { Formula, Number } from '../../icons';

const varStyles = css(codeBlock.structuredVariableStyles, {
  display: 'flex',
  alignItems: 'center',
});

const backgroundColorStyles = (isValue: boolean) =>
  css({
    padding: '4px 8px',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    background: isValue
      ? cssVar('structuredCalculationSimpleColor')
      : cssVar('structuredCalculationVariableColor'),
  });

const iconStyles = css({
  display: 'inline-flex',
  verticalAlign: 'text-top',
  height: '16px',
  width: '16px',
  marginRight: '4px',
  pointerEvents: 'none',
  userSelect: 'none',
});

const emptyStyles = css({
  '::after': {
    display: 'inline',
    content: '" "',
  },
  // Slate creates a <br> for us. Pls no
  br: { display: 'none' },
});

const formulaIconStyles = css({
  width: '16px',
  height: '100%',
  display: 'flex',
  alignItems: 'center',
});

interface NonInteractiveCodeVariableProps {
  readonly children: ReactNode;
  readonly empty: boolean;
  readonly type?: SerializedType | CellValueType;
  /** Is this a simple value (just a number), or a calculation(2 + 5) */
  readonly isValue?: boolean;
  /** Do you want the UI to change if the calculation changes type? */
  readonly allowTypeChange?: boolean;
}

export const CodeVariableDefinition = ({
  isValue = true,
  allowTypeChange = false,
  empty,
  children,
  type,
}: NonInteractiveCodeVariableProps) => {
  const Icon = useMemo(() => (type ? getTypeIcon(type) : Number), [type]);

  return (
    <span css={[varStyles, empty && emptyStyles]}>
      <span css={formulaIconStyles}>{!isValue && <Formula />}</span>
      <span css={backgroundColorStyles(!allowTypeChange || isValue)}>
        <span css={[Icon && iconStyles]} contentEditable={false}>
          {Icon && <Icon />}
        </span>
        <span>{children}</span>
      </span>
    </span>
  );
};
