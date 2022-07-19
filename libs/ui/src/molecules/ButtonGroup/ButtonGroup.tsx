import { css } from '@emotion/react';
import { ReactNode } from 'react';

const buttonGroupWrapperStyles = css({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

interface ButtonGroupProps {
  readonly children: ReactNode;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({ children }) => {
  return <div css={buttonGroupWrapperStyles}>{children}</div>;
};
