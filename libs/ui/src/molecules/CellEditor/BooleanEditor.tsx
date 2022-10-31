import type { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { Toggle } from '../../atoms';
import { p24Bold } from '../../primitives';

const wrapperStyles = css({
  display: 'flex',
  gap: '4px',
  alignItems: 'center',
});

const hiddenChildrenStyles = css({
  display: 'none',
});

export interface BooleanEditorProps {
  children?: ReactNode;
  value?: string;
  onChangeValue: (
    value: string | undefined // only booleans for now
  ) => void;
}

export const BooleanEditor: FC<BooleanEditorProps> = ({
  children,
  value = 'false',
  onChangeValue,
}) => {
  return (
    <div contentEditable={false} css={wrapperStyles}>
      <Toggle
        active={value !== 'false' && value !== 'no' && value.trim() !== ''}
        onChange={(newValue) => onChangeValue(newValue ? 'true' : 'false')}
      />
      <span css={p24Bold}>{value === 'true' ? 'Yes' : 'No'}</span>
      <div css={hiddenChildrenStyles}>{children}</div>
    </div>
  );
};
