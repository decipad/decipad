/* eslint decipad/css-prop-named-variable: 0 */
import { FC } from 'react';
import { css } from '@emotion/react';
import { Checkbox as CheckboxChecked, CheckboxUnchecked } from '../../icons';

const wrapper = css({
  width: 16,
  height: 16,
});

export interface CheckboxProps {
  readonly checked: boolean;
  readonly size?: number;
}

export const Checkbox: FC<CheckboxProps> = ({ checked, size }) => {
  return (
    <div
      data-testid="checkbox"
      css={size ? { width: size, height: size } : wrapper}
    >
      {checked ? <CheckboxChecked /> : <CheckboxUnchecked />}
    </div>
  );
};
