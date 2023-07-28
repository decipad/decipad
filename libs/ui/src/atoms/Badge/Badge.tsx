import { SerializedStyles, css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { p12Medium } from '../../primitives';
import { componentCssVars } from '../../styles';

const defaultStyles = css(
  p12Medium,

  {
    color: componentCssVars('ButtonPrimaryDefaultText'),
    backgroundColor: componentCssVars('ButtonPrimaryDefaultBackground'),
    padding: '4px 8px',
    borderRadius: '6px',
  }
);

export const Badge: FC<{ styles?: SerializedStyles; children: ReactNode }> = ({
  children,
  styles: extraStyles,
}) => {
  const styles = [defaultStyles, extraStyles];
  return <span css={styles}>{children}</span>;
};
