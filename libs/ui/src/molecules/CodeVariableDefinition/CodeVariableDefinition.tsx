import { SerializedType } from '@decipad/computer';
import { CellValueType } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { ReactNode, useMemo, useState } from 'react';
import { Formula, Number } from '../../icons';
import { cssVar } from '../../primitives';
import { codeBlock } from '../../styles';
import { hideOnPrint } from '../../styles/editor-layout';
import { getTypeIcon } from '../../utils';

const varStyles = (type: 'simple' | 'formula') =>
  css(codeBlock.structuredVariableStyles, {
    padding: '4px 8px',
    borderRadius: '6px',
    background:
      type === 'formula'
        ? cssVar('structuredCalculationVariableColor')
        : cssVar('structuredCalculationSimpleColor'),
    display: 'flex',
    alignItems: 'center',
    overflowWrap: 'anywhere',
    maxWidth: '174px',
    whiteSpace: 'normal',
    '@media print': {
      background: 'unset',
    },
  });

const iconStyles = css({
  display: 'inline-flex',
  verticalAlign: 'text-top',
  height: '16px',
  width: '16px',
  marginRight: '4px',
});

const emptyStyles = css({
  '::after': {
    display: 'inline',
    content: '" "',
  },
  // Slate creates a <br> for us. Pls no
  br: { display: 'none' },
});

const formulaIconStyles = css([
  hideOnPrint,
  {
    position: 'absolute',
    left: '-18px',
    width: '16px',
    height: '100%',
    display: 'grid',
    alignItems: 'center',
  },
]);

interface NonInteractiveCodeVariableProps {
  readonly children: ReactNode;
  readonly empty: boolean;
  readonly type?: SerializedType | CellValueType;
  readonly isValue?: boolean;
  readonly onDragStartInlineResult?: (e: React.DragEvent) => void;
  readonly onDragEnd?: (e: React.DragEvent) => void;
}

export const CodeVariableDefinition = ({
  isValue = true,
  empty,
  children,
  type,
  onDragStartInlineResult,
  onDragEnd,
}: NonInteractiveCodeVariableProps) => {
  const [grabbing, setGrabbing] = useState(false);
  const Icon = useMemo(() => (type ? getTypeIcon(type) : Number), [type]);

  return (
    <span
      css={[varStyles(isValue ? 'simple' : 'formula'), empty && emptyStyles]}
    >
      {!isValue && (
        <span css={[formulaIconStyles]}>
          <Formula />
        </span>
      )}
      <span
        css={
          Icon && [
            hideOnPrint,
            iconStyles,
            onDragStartInlineResult && {
              cursor: 'grab',
            },
            grabbing && { cursor: 'grabbing' },
          ]
        }
        contentEditable={false}
        draggable
        onDragStart={(e) => {
          onDragStartInlineResult?.(e);
          setGrabbing(true);
        }}
        onDragEnd={(e) => {
          onDragEnd?.(e);
          setGrabbing(false);
        }}
      >
        {Icon && <Icon />}
      </span>
      <span>{children}</span>
    </span>
  );
};
