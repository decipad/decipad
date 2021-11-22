import { css } from '@emotion/react';
import { PlatePluginComponent } from '@udecode/plate';

const styles = css({
  textDecoration: 'underline',
});

export const UnderlineLeaf: PlatePluginComponent = ({ children }) => {
  return <span css={styles}>{children}</span>;
};
