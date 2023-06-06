import { SerializedStyles, css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, p12Medium, setCssVar } from '../../primitives';

const styles = css(
  p12Medium,
  setCssVar('currentTextColor', cssVar('iconColorDark')),
  {
    padding: '4px 8px',
    borderRadius: '6px',
  }
);

export const Badge: FC<{ styles?: SerializedStyles; children: ReactNode }> = ({
  children,
  styles: extraCss,
}) => {
  return (
    <span
      css={[
        styles,
        { backgroundColor: cssVar('buttonBrandBackground') },
        extraCss,
      ]}
    >
      {children}
    </span>
  );
};
