import type { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import type { Result } from '@decipad/computer';
import { noop } from '@decipad/utils';
import { Toggle } from '../../atoms';

const booleanWrapperStyles = css({
  display: 'none',
});

export interface BooleanEditorProps {
  children?: ReactNode;
  value?: Result.OneResult;
  onChangeValue?: (
    value: Result.Result<'boolean'>['value'] | undefined // only booleans for now
  ) => void;
}

export const BooleanEditor: FC<BooleanEditorProps> = ({
  children,
  value: _value,
  onChangeValue = noop,
}) => {
  const value = _value || 'false';
  return (
    <div contentEditable={false}>
      <Toggle
        active={value === 'true' || value === 'yes'}
        onChange={onChangeValue}
      />
      <div css={booleanWrapperStyles}>{children}</div>
    </div>
  );
};
