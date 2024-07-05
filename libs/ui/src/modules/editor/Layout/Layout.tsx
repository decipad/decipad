import { forwardRef } from 'react';
import { css } from '@emotion/react';

const styles = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '16px',
});

export const Layout = forwardRef<
  HTMLUListElement,
  React.PropsWithChildren<unknown>
>(({ children }, ref) => {
  return (
    <ul ref={ref} css={styles}>
      {children}
    </ul>
  );
});
