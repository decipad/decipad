/* eslint decipad/css-prop-named-variable: 0 */
import { FC } from 'react';
import { css } from '@emotion/react';
import { tableWrapperTransformStyles } from '../EditorTable/EditorTable';
import { cssVar } from '../../../primitives';

const gutterWidth = '60px';

const styles = css({
  display: 'flex',
  // flexWrap: 'wrap',
  gap: `0px ${gutterWidth}`,
  // overflowX: 'auto', // Maybe?
  '&:hover li': {
    borderColor: 'lightgrey',
  },
  paddingLeft: gutterWidth,
  paddingRight: gutterWidth,
});

export const Layout: FC<React.PropsWithChildren<unknown>> = ({ children }) => {
  return (
    <div
      css={[
        // Needs to be disabled on narrow viewports; otherwise there are issues
        tableWrapperTransformStyles,
        {
          width: cssVar('editorWidth'),
          paddingLeft: '1rem',
          paddingRight: '1rem',
        },
      ]}
    >
      <ul css={styles}>{children}</ul>
    </div>
  );
};
