import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { p12Regular } from '../../primitives';

export interface MenuItemProps {
  readonly children: ReactNode;
  readonly forId: string;
  readonly text: string;
}

const labelStyles = css(p12Regular, {
  paddingRight: '0.5rem',
  lineHeight: '1.5rem',
});

const containerStyles = css({});

export const LabeledInput: FC<MenuItemProps> = ({ children, forId, text }) => {
  return (
    <div css={containerStyles}>
      <label css={labelStyles} htmlFor={forId}>
        {text}:
      </label>
      {children}
    </div>
  );
};
