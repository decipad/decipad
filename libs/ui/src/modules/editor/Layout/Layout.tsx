/* eslint decipad/css-prop-named-variable: 0 */
import { FC } from 'react';
import { css } from '@emotion/react';

const styles = css({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '24px',
  '&:hover li': {
    borderColor: 'lightgrey',
  },
});

export const Layout: FC<React.PropsWithChildren<unknown>> = ({ children }) => {
  return (
    <div
      css={
        [
          // Needs to be disabled on narrow viewports; otherwise there are issues
          // tableWrapperTransformStyles,
          // {
          //   width: cssVar('editorWidth'),
          //   paddingLeft: '1rem',
          //   paddingRight: '1rem',
          // },
        ]
      }
    >
      <ul css={styles}>{children}</ul>
    </div>
  );
};
